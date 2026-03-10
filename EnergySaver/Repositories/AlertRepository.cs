using System;
using EnergySaver.Models;
using EnergySaver.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;
using EnergySaver.Data;

namespace EnergySaver.Repositories
{
    public class AlertRepository : IAlertRepository
    {
        private readonly ApplicationDbContext _context;

        public AlertRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<Alert>> GetAllAlertsAsync()
        {
            return await _context.Alerts
                .Include(a => a.Line) // include Line details
                .ToListAsync();
        }
        public async Task<List<Alert>> GetAlertsByLineIdAsync(int lineId)
        {
            return await _context.Alerts.Include(a => a.Line) 
                .Where(a => a.LineId == lineId) .ToListAsync(); 
        }
        public async Task<bool> ResolveAlertAsync(int alertId) 
        { 
            var alert = await _context.Alerts.FirstOrDefaultAsync(a => a.AlertId == alertId); 
            if (alert == null) return false; alert.Status = "Resolved"; 
            await _context.SaveChangesAsync(); return true;
        }

    }


}
