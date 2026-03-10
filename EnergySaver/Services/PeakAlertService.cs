using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using EnergySaver.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using EnergySaver.Data;       

namespace EnergySaver.Services
{
    public class PeakAlertService : BackgroundService
    {
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly ILogger<PeakAlertService> _logger;

        public PeakAlertService(IServiceScopeFactory scopeFactory, ILogger<PeakAlertService> logger)
        {
            _scopeFactory = scopeFactory;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            while (!stoppingToken.IsCancellationRequested)
            {
                await CheckHourlyPeakAsync();
                await Task.Delay(TimeSpan.FromHours(1), stoppingToken);
            }
        }

        private async Task CheckHourlyPeakAsync()
        {
            using var scope = _scopeFactory.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

            var now = DateTime.UtcNow;
            var oneHourAgo = now.AddHours(-1);

            // ✅ Only readings in the current hour window
            var readings = await (
                from rule in db.AlertRules
                join line in db.Lines on rule.LineId equals line.LineId
                join meter in db.Meters on line.LineId equals meter.LineId
                join reading in db.EnergyReadings on meter.MeterId equals reading.MeterId
                where reading.TimeStamp >= oneHourAgo && reading.TimeStamp <= now
                select new
                {
                    rule.LineId,
                    rule.PeakThreshold,
                    line.LineName,
                    reading.ConsumedKwh
                }).ToListAsync();

            // ✅ Aggregate per line across all meters
            var hourlyResults = readings
                .GroupBy(r => new { r.LineId, r.LineName, r.PeakThreshold })
                .Select(g => new
                {
                    g.Key.LineId,
                    g.Key.LineName,
                    g.Key.PeakThreshold,
                    HourEnd = now,
                    TotalKwh = g.Sum(x => x.ConsumedKwh)
                })
                .ToList();

            foreach (var result in hourlyResults)
            {
                if (result.TotalKwh > result.PeakThreshold)
                {
                    // ✅ Prevent duplicates in the same hour window
                    bool alreadyExists = await db.Alerts.AnyAsync(a =>
                        a.LineId == result.LineId &&
                        a.Type == "Peak Exceeded" &&
                        a.AlertTime >= oneHourAgo && a.AlertTime <= now);

                    if (!alreadyExists)
                    {
                        db.Alerts.Add(new Alert
                        {
                            LineId = result.LineId,
                            TriggeredValue = result.TotalKwh,
                            AlertTime = now,
                            Type = "Peak Exceeded",
                            Status = "Active"
                        });

                        _logger.LogInformation(
                            "Peak alert triggered for Line {line}: {value} > {threshold}",
                            result.LineName, result.TotalKwh, result.PeakThreshold
                        );
                    }
                }
            }

            await db.SaveChangesAsync();
            _logger.LogInformation("Hourly peak check completed at {time}", now);
        }
    }
}
