using EnergySaver.DTO;
using EnergySaver.Models;

namespace EnergySaver.Services.Interfaces
{
    public interface IAlertRuleService
    {
        Task<IEnumerable<object>> GetAllAsync();
        Task<object?> GetByIdAsync(int id);
        Task<object> AddAsync(AlertRule rule);
        Task<object?> UpdateAsync(int id, AlertRule rule);
        Task<bool> DeleteAsync(int id);
    }


}
