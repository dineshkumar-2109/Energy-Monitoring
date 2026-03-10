using EnergySaver.Models;

namespace EnergySaver.Services.Interfaces
{
    public interface IAlertService
    {
        Task<List<Alert>> GetAllAlertsAsync();
        Task<List<Alert>> GetAlertsByLineIdAsync(int lineId);
        Task<bool> ResolveAlertAsync(int alertId);

    }

}
