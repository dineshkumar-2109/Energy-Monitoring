using System;
using EnergySaver.Data;
using EnergySaver.Models;
using EnergySaver.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace EnergySaver.Repositories
{
    public class LineRepository : ILineRepository
    {
        private readonly ApplicationDbContext _context;

        public LineRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<Line>> GetAllLinesAsync()
        {
            return await _context.Lines.ToListAsync();
        }

        public async Task<List<EnergyReading>> GetReadingsForLineAsync(int lineId, DateTime start, DateTime end)
        {
            // Join EnergyReadings -> Meters -> Lines without navigation properties
            var query = from r in _context.EnergyReadings
                        join m in _context.Meters on r.MeterId equals m.MeterId
                        join l in _context.Lines on m.LineId equals l.LineId
                        where l.LineId == lineId && r.TimeStamp >= start && r.TimeStamp <= end
                        select r;

            return await query.ToListAsync();
        }

    }





}
