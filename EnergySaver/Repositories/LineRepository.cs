using EnergySaver.Data;
using EnergySaver.Models;
using EnergySaver.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace EnergySaver.Repositories
{
    // Lines, meters and aggregated energy readings. All aggregation runs in SQL.
    public class LineRepository : ILineRepository
    {
        private readonly ApplicationDbContext _db;

        public LineRepository(ApplicationDbContext db)
        {
            _db = db;
        }

        public Task<List<Line>> GetLinesAsync(IReadOnlyCollection<int>? lineIds = null) =>
            _db.Lines.AsNoTracking()
                .Where(l => lineIds == null || lineIds.Contains(l.LineId))
                .OrderBy(l => l.LineName)
                .ToListAsync();

        public Task<Line?> GetLineWithMetersAsync(int lineId) =>
            _db.Lines.AsNoTracking()
                .Include(l => l.Meters)
                .FirstOrDefaultAsync(l => l.LineId == lineId);

        public Task<List<int>> GetExistingLineIdsAsync(IEnumerable<int> lineIds)
        {
            var ids = lineIds.Distinct().ToList();
            return _db.Lines.Where(l => ids.Contains(l.LineId)).Select(l => l.LineId).ToListAsync();
        }

        public Task<bool> ExistsAsync(int lineId) => _db.Lines.AnyAsync(l => l.LineId == lineId);

        public Task<Dictionary<int, int>> GetMeterCountsAsync(IReadOnlyCollection<int>? lineIds = null) =>
            _db.Meters
                .Where(m => lineIds == null || lineIds.Contains(m.LineId))
                .GroupBy(m => m.LineId)
                .Select(g => new { LineId = g.Key, Count = g.Count() })
                .ToDictionaryAsync(x => x.LineId, x => x.Count);

        public Task<int> CountMetersAsync() => _db.Meters.CountAsync();

        public async Task<List<HourlyLineKwh>> GetHourlyKwhAsync(DateTime from, DateTime to, IReadOnlyCollection<int>? lineIds = null)
        {
            var rows = await _db.EnergyReadings
                .Where(r => r.Timestamp >= from && r.Timestamp < to)
                .Where(r => lineIds == null || lineIds.Contains(r.Meter.LineId))
                .GroupBy(r => new { r.Meter.LineId, r.Timestamp.Date, r.Timestamp.Hour })
                .Select(g => new { g.Key.LineId, g.Key.Date, g.Key.Hour, Kwh = g.Sum(r => r.ConsumedKwh) })
                .ToListAsync();

            return rows
                .Select(x => new HourlyLineKwh(x.LineId, DateTime.SpecifyKind(x.Date.AddHours(x.Hour), DateTimeKind.Utc), x.Kwh))
                .ToList();
        }

        public Task<Dictionary<int, decimal>> GetKwhByMeterAsync(int lineId, DateTime from, DateTime to) =>
            _db.EnergyReadings
                .Where(r => r.Meter.LineId == lineId && r.Timestamp >= from && r.Timestamp < to)
                .GroupBy(r => r.MeterId)
                .Select(g => new { MeterId = g.Key, Kwh = g.Sum(r => r.ConsumedKwh) })
                .ToDictionaryAsync(x => x.MeterId, x => x.Kwh);
    }
}
