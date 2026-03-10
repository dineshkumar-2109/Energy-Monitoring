using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using EnergySaver.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using EnergySaver.Data;       // AppDbContext
    // Line, Meter, EnergyReading, Alert, AlertRule

namespace EnergySaver.Services
{
    public class DailyAlertService : BackgroundService
    {
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly ILogger<DailyAlertService> _logger;

        public DailyAlertService(IServiceScopeFactory scopeFactory, ILogger<DailyAlertService> logger)
        {
            _scopeFactory = scopeFactory;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            while (!stoppingToken.IsCancellationRequested)
            {
                await CheckDailyConsumptionAsync();
                await Task.Delay(TimeSpan.FromHours(12), stoppingToken);
            }
        }

        private async Task CheckDailyConsumptionAsync()
        {
            using var scope = _scopeFactory.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

            var today = DateTime.UtcNow.Date;
            var tomorrow = today.AddDays(1);

            // ✅ Only readings for the present day
            var dailyData = await (
                from rule in db.AlertRules
                join line in db.Lines on rule.LineId equals line.LineId
                join meter in db.Meters on line.LineId equals meter.LineId
                join reading in db.EnergyReadings on meter.MeterId equals reading.MeterId
                where reading.TimeStamp >= today && reading.TimeStamp < tomorrow
                select new
                {
                    rule.LineId,
                    rule.DailyKwhThreshold,
                    line.LineName,
                    reading.ConsumedKwh,
                    reading.TimeStamp
                }).ToListAsync();

            var dailyResults = dailyData
                .GroupBy(r => new { r.LineId, r.LineName, r.DailyKwhThreshold })
                .Select(g => new
                {
                    g.Key.LineId,
                    g.Key.LineName,
                    g.Key.DailyKwhThreshold,
                    TotalKwh = g.Sum(x => x.ConsumedKwh),
                    LatestTime = g.Max(x => x.TimeStamp)
                })
                .ToList();

            foreach (var result in dailyResults)
            {
                if (result.TotalKwh > result.DailyKwhThreshold)
                {
                    // ✅ Prevent duplicate alerts for the same day
                    bool alreadyExists = await db.Alerts.AnyAsync(a =>
                        a.LineId == result.LineId &&
                        a.Type == "Daily Limit" &&
                        a.AlertTime.Date == today);

                    if (!alreadyExists)
                    {
                        db.Alerts.Add(new Alert
                        {
                            LineId = result.LineId,
                            TriggeredValue = result.TotalKwh,
                            AlertTime = result.LatestTime,
                            Type = "Daily Limit",
                            Status = "Active"
                        });

                        _logger.LogInformation(
                            "Daily alert triggered for Line {line}: {value} > {threshold}",
                            result.LineName, result.TotalKwh, result.DailyKwhThreshold
                        );
                    }
                }
            }

            await db.SaveChangesAsync();
            _logger.LogInformation("Daily check completed at {time}", DateTime.UtcNow);
        }


        
    }
}

