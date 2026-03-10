using System;
using EnergySaver.Models;
using EnergySaver.Repositories.Interfaces;
using EnergySaver.Data;
using Microsoft.EntityFrameworkCore;
namespace EnergySaver.Repositories
{


    public class AlertRuleRepository : IAlertRuleRepository
    {
        private readonly ApplicationDbContext _context;

        public AlertRuleRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<AlertRule>> GetAllAsync()
        {
            return await _context.AlertRules
                .Include(r => r.Line) // eager load Line
                .ToListAsync();
        }

        public async Task<AlertRule?> GetByIdAsync(int id)
        {
            return await _context.AlertRules
                .Include(r => r.Line)
                .FirstOrDefaultAsync(r => r.RuleId == id);
        }

        public async Task<AlertRule> AddAsync(AlertRule rule)
        {
            _context.AlertRules.Add(rule);
            await _context.SaveChangesAsync();
            return await GetByIdAsync(rule.RuleId); // return with Line included
        }

        public async Task<AlertRule> UpdateAsync(AlertRule rule)
        {
            _context.AlertRules.Update(rule);
            await _context.SaveChangesAsync();
            return await GetByIdAsync(rule.RuleId);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var rule = await _context.AlertRules.FindAsync(id);
            if (rule == null) return false;

            _context.AlertRules.Remove(rule);
            await _context.SaveChangesAsync();
            return true;
        }
    }


}
