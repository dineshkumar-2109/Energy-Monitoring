using EnergySaver.Models;

namespace EnergySaver.Repositories.Interfaces
{
    public interface IAlertRuleRepository
    {
        Task<IEnumerable<AlertRule>> GetAllAsync();
        Task<AlertRule?> GetByIdAsync(int id);
        Task<AlertRule> AddAsync(AlertRule rule);
        Task<AlertRule> UpdateAsync(AlertRule rule);
        Task<bool> DeleteAsync(int id);
    }


}
