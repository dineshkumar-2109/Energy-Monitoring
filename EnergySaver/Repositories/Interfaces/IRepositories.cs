using EnergySaver.Models;

namespace EnergySaver.Repositories.Interfaces
{
    // kWh used by a line during one clock hour (UTC).
    public record HourlyLineKwh(int LineId, DateTime Hour, decimal Kwh);

    public interface IUserRepository
    {
        Task<User?> GetByEmailAsync(string email);
        Task<User?> GetByIdAsync(string id);
        Task<List<User>> GetAllAsync();
        Task<bool> EmailExistsAsync(string email);
        Task AddAsync(User user);
        Task DeleteAsync(User user);
    }

    public interface ILineRepository
    {
        // lineIds: Restrict to these lines, or null for all lines.
        Task<List<Line>> GetLinesAsync(IReadOnlyCollection<int>? lineIds = null);
        Task<Line?> GetLineWithMetersAsync(int lineId);
        Task<List<int>> GetExistingLineIdsAsync(IEnumerable<int> lineIds);
        Task<bool> ExistsAsync(int lineId);
        Task<Dictionary<int, int>> GetMeterCountsAsync(IReadOnlyCollection<int>? lineIds = null);
        Task<int> CountMetersAsync();

        // Sum of readings per line and hour in [from, to).
        Task<List<HourlyLineKwh>> GetHourlyKwhAsync(DateTime from, DateTime to, IReadOnlyCollection<int>? lineIds = null);

        // Total kWh per meter of a line in [from, to).
        Task<Dictionary<int, decimal>> GetKwhByMeterAsync(int lineId, DateTime from, DateTime to);
    }

    public interface IAlertRepository
    {
        Task<List<Alert>> GetAsync(IReadOnlyCollection<int>? lineIds, AlertStatus? status, int? lineId);
        Task<Alert?> GetByIdAsync(int alertId);
        Task<Dictionary<int, int>> CountActiveByLineAsync(IReadOnlyCollection<int>? lineIds = null);
        Task<bool> ExistsSinceAsync(int lineId, AlertType type, DateTime since);
        void Add(Alert alert);
        Task SaveChangesAsync();
    }

    public interface IAlertRuleRepository
    {
        Task<List<AlertRule>> GetAllAsync();
        Task<List<AlertRule>> GetActiveAsync();
        Task<AlertRule?> GetByIdAsync(int id);
        Task<bool> ExistsForLineAsync(int lineId, int? excludingRuleId = null);
        Task AddAsync(AlertRule rule);
        Task UpdateAsync(AlertRule rule);
        Task DeleteAsync(AlertRule rule);
    }
}
