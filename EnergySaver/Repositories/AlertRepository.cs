using EnergySaver.Data;
using EnergySaver.Models;
using EnergySaver.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace EnergySaver.Repositories
{
    public class AlertRepository : IAlertRepository
    {
        private readonly ApplicationDbContext _db;

        public AlertRepository(ApplicationDbContext db)
        {
            _db = db;
        }

        public Task<List<Alert>> GetAsync(IReadOnlyCollection<int>? lineIds, AlertStatus? status, int? lineId) =>
            _db.Alerts.AsNoTracking()
                .Include(a => a.Line)
                .Where(a => lineIds == null || lineIds.Contains(a.LineId))
                .Where(a => status == null || a.Status == status)
                .Where(a => lineId == null || a.LineId == lineId)
                .OrderByDescending(a => a.TriggeredAt)
                .ToListAsync();

        public Task<Alert?> GetByIdAsync(int alertId) =>
            _db.Alerts.Include(a => a.Line).FirstOrDefaultAsync(a => a.AlertId == alertId);

        public Task<Dictionary<int, int>> CountActiveByLineAsync(IReadOnlyCollection<int>? lineIds = null) =>
            _db.Alerts
                .Where(a => a.Status == AlertStatus.Active)
                .Where(a => lineIds == null || lineIds.Contains(a.LineId))
                .GroupBy(a => a.LineId)
                .Select(g => new { LineId = g.Key, Count = g.Count() })
                .ToDictionaryAsync(x => x.LineId, x => x.Count);

        public Task<bool> ExistsSinceAsync(int lineId, AlertType type, DateTime since) =>
            _db.Alerts.AnyAsync(a => a.LineId == lineId && a.Type == type && a.TriggeredAt >= since);

        public void Add(Alert alert) => _db.Alerts.Add(alert);

        public Task SaveChangesAsync() => _db.SaveChangesAsync();
    }
}
