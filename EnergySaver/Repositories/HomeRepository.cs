using System;
using EnergySaver.Data;
using EnergySaver.DTO;
using EnergySaver.Models;
using EnergySaver.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;


namespace EnergySaver.Repositories
{


    public class HomeRepository : IHomeRepository
    {
        private readonly ApplicationDbContext _context;

        public HomeRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<HomeSummaryDto> GetHomeSummaryAsync()
        {
            var today = DateTime.UtcNow.Date;

            // Group readings by Line + Timestamp, sum meters per line at each timestamp
            var lineTotals = await _context.EnergyReadings
                .Where(r => r.TimeStamp.Date == today)
                .GroupBy(r => new { r.Meter.Line.LineId, r.TimeStamp })
                .Select(g => new
                {
                    g.Key.LineId,
                    TotalAtTimestamp = g.Sum(r => r.ConsumedKwh)
                })
                .GroupBy(x => x.LineId)
                .Select(g => new
                {
                    Peak = g.Max(x => x.TotalAtTimestamp),
                    Low = g.Min(x => x.TotalAtTimestamp),
                    Total = g.Sum(x => x.TotalAtTimestamp)
                })
                .ToListAsync();

            var totalConsumption = lineTotals.Sum(x => x.Total);
            var peak = lineTotals.Sum(x => x.Peak);
            var low = lineTotals.Sum(x => x.Low);
            var demandVariation = peak == 0 ? 0 : ((peak - low) / peak) * 100;

            var activeMeters = await _context.Meters.CountAsync(m => m.Line != null);

            return new HomeSummaryDto
            {
                TotalConsumption = totalConsumption,
                DemandVariation = demandVariation,
                ActiveMeters = activeMeters
            };
        }
    }


}
