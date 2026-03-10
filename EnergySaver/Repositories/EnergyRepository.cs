using EnergySaver.Data;
using EnergySaver.Models;
using EnergySaver.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace EnergySaver.Repositories
{
    
    public class EnergyRepository : IEnergyRepository
    {
        private readonly ApplicationDbContext _context;

        public EnergyRepository(ApplicationDbContext context)
        {
            _context = context;
        }
        public async Task<List<Line>> GetAllLinesAsync() 
        { 
            return await _context.Lines.ToListAsync(); 
        }
        public async Task<int> GetMeterCountByLineAsync(int lineId)
        {
            return await _context.Meters
                .Where(m => m.LineId == lineId)
                .CountAsync();
        }

        public async Task<decimal> GetPeakReadingByLineAsync(int lineId, DateTime date)
        {
            var start = date.Date;
            var end = start.AddDays(1);

            var query = _context.EnergyReadings
                .Where(r => r.Meter.LineId == lineId && r.TimeStamp >= start && r.TimeStamp < end)
                .GroupBy(r => new { r.TimeStamp.Date, Hour = r.TimeStamp.Hour }) // group by hour
                .Select(g => g.Sum(r => r.ConsumedKwh)); // sum all readings in that hour across meters

            return await query.MaxAsync(); // max hourly sum
        }


        public async Task<decimal> GetTotalConsumptionByLineAsync(int lineId, DateTime date)
        {
            var start = date.Date;
            var end = start.AddDays(1);
            return await _context.EnergyReadings
                .Where(r => r.Meter.LineId == lineId && r.TimeStamp >= start && r.TimeStamp < end)
                .SumAsync(r => (decimal?)r.ConsumedKwh) ?? 0; ;
        }
    }

}
