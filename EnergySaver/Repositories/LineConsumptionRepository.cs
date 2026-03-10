

using EnergySaver.Data;
using EnergySaver.DTO;
using EnergySaver.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;



namespace EnergySaver.Repositories
{
   

    public class LineConsumptionRepository : ILineConsumptionRepository
    {
        private readonly ApplicationDbContext _context;

        public LineConsumptionRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        // ✅ For a single day
        public async Task<object> GetLineMetersWithConsumptionAsync(int lineId, DateTime date)
        {
            var start = date.Date;
            var end = start.AddDays(1);

            var line = await _context.Lines
                .Where(l => l.LineId == lineId)
                .Select(l => new
                {
                    l.LineId,
                    l.LineName,
                    Meters = (from m in _context.Meters
                              where m.LineId == l.LineId
                              select new
                              {
                                  m.MeterId,
                                  m.MeterName,
                                  Consumption = _context.EnergyReadings
                                      .Where(r => r.MeterId == m.MeterId && r.TimeStamp >= start && r.TimeStamp < end)
                                      .Sum(r => (decimal?)r.ConsumedKwh) ?? 0
                              }).ToList()
                })
                .FirstOrDefaultAsync();

            if (line == null) return null;

            var totalConsumption = line.Meters.Sum(m => m.Consumption);
            var numberOfMeters = line.Meters.Count;
            var averageConsumption = numberOfMeters > 0 ? totalConsumption / numberOfMeters : 0;
            var peakConsumption = line.Meters.Any() ? line.Meters.Max(m => m.Consumption) : 0;

            return new
            {
                line.LineId,
                line.LineName,
                totalConsumption,
                averageConsumption,
                numberOfMeters,
                peakConsumption,
                line.Meters
            };
        }

        // ✅ For a date range
        public async Task<object> GetLineMetersWithConsumptionRangeAsync(int lineId, DateTime startDate, DateTime endDate)
        {
            var line = await _context.Lines
                .Where(l => l.LineId == lineId)
                .Select(l => new
                {
                    l.LineId,
                    l.LineName,
                    Meters = (from m in _context.Meters
                              where m.LineId == l.LineId
                              select new
                              {
                                  m.MeterId,
                                  m.MeterName,
                                  Consumption = _context.EnergyReadings
                                      .Where(r => r.MeterId == m.MeterId && r.TimeStamp >= startDate && r.TimeStamp < endDate)
                                      .Sum(r => (decimal?)r.ConsumedKwh) ?? 0
                              }).ToList()
                })
                .FirstOrDefaultAsync();

            if (line == null) return null;

            var totalConsumption = line.Meters.Sum(m => m.Consumption);
            var numberOfMeters = line.Meters.Count;
            var averageConsumption = numberOfMeters > 0 ? totalConsumption / numberOfMeters : 0;
            var peakConsumption = line.Meters.Any() ? line.Meters.Max(m => m.Consumption) : 0;

            return new
            {
                line.LineId,
                line.LineName,
                totalConsumption,
                averageConsumption,
                numberOfMeters,
                peakConsumption,
                line.Meters
            };
        }

    }


}



