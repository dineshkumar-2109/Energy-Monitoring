using EnergySaver.Data;
using EnergySaver.Models;
using EnergySaver.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace EnergySaver.Repositories
{
    public class AlertRuleRepository : IAlertRuleRepository
    {
        private readonly ApplicationDbContext _db;

        public AlertRuleRepository(ApplicationDbContext db)
        {
            _db = db;
        }

        public Task<List<AlertRule>> GetAllAsync() =>
            _db.AlertRules.AsNoTracking().Include(r => r.Line).OrderBy(r => r.Line.LineName).ToListAsync();

        public Task<List<AlertRule>> GetActiveAsync() =>
            _db.AlertRules.AsNoTracking().Include(r => r.Line)
                .Where(r => r.Status == AlertRuleStatus.Active)
                .ToListAsync();

        public Task<AlertRule?> GetByIdAsync(int id) =>
            _db.AlertRules.Include(r => r.Line).FirstOrDefaultAsync(r => r.AlertRuleId == id);

        public Task<bool> ExistsForLineAsync(int lineId, int? excludingRuleId = null) =>
            _db.AlertRules.AnyAsync(r => r.LineId == lineId && (excludingRuleId == null || r.AlertRuleId != excludingRuleId));

        public async Task AddAsync(AlertRule rule)
        {
            _db.AlertRules.Add(rule);
            await _db.SaveChangesAsync();
            await _db.Entry(rule).Reference(r => r.Line).LoadAsync();
        }

        public async Task UpdateAsync(AlertRule rule)
        {
            await _db.SaveChangesAsync();
            await _db.Entry(rule).Reference(r => r.Line).LoadAsync();
        }

        public async Task DeleteAsync(AlertRule rule)
        {
            _db.AlertRules.Remove(rule);
            await _db.SaveChangesAsync();
        }
    }
}
