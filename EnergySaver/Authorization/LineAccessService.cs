using System.Security.Claims;
using EnergySaver.Data;
using Microsoft.EntityFrameworkCore;

namespace EnergySaver.Authorization
{
    public interface ILineAccessService
    {
        // Returns the line ids the user may see, or null when the user may see every line.
        Task<IReadOnlyList<int>?> GetAccessibleLineIdsAsync(ClaimsPrincipal user);

        // True when the user is allowed to read data for the given line.
        Task<bool> CanAccessLineAsync(ClaimsPrincipal user, int lineId);
    }

    // Central place for line-level (row-level) authorization.
    // Admins and Employees can see every line; Managers only the lines assigned to them.
    public class LineAccessService : ILineAccessService
    {
        private readonly ApplicationDbContext _db;

        public LineAccessService(ApplicationDbContext db)
        {
            _db = db;
        }

        public async Task<IReadOnlyList<int>?> GetAccessibleLineIdsAsync(ClaimsPrincipal user)
        {
            if (!user.IsInRole(Roles.Manager)) return null;

            var userId = user.GetUserId();
            if (userId is null) return Array.Empty<int>();

            return await _db.ManagerLines
                .Where(ml => ml.UserId == userId)
                .Select(ml => ml.LineId)
                .ToListAsync();
        }

        public async Task<bool> CanAccessLineAsync(ClaimsPrincipal user, int lineId)
        {
            var allowed = await GetAccessibleLineIdsAsync(user);
            return allowed is null || allowed.Contains(lineId);
        }
    }
}
