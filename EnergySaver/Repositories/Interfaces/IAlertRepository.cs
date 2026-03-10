using EnergySaver.Models;

namespace EnergySaver.Repositories.Interfaces
{
    public interface IAlertRepository
    {
        Task<List<Alert>> GetAllAlertsAsync();
        Task<List<Alert>> GetAlertsByLineIdAsync(int lineId);
        Task<bool> ResolveAlertAsync(int alertId);
    }

}
