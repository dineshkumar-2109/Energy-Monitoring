using EnergySaver.Models;
using EnergySaver.Repositories.Interfaces;
using EnergySaver.Services.Interfaces;


namespace EnergySaver.Services
{
    

    public class AlertService : IAlertService
    {
        private readonly IAlertRepository _repository;

        public AlertService(IAlertRepository repository)
        {
            _repository = repository;
        }

        public async Task<List<Alert>> GetAllAlertsAsync()
        {
            return await _repository.GetAllAlertsAsync();
        }
        public async Task<List<Alert>> GetAlertsByLineIdAsync(int lineId) 
        {
            return await _repository.GetAlertsByLineIdAsync(lineId); 
        }
        public async Task<bool> ResolveAlertAsync(int alertId) 
        { 
            return await _repository.ResolveAlertAsync(alertId); 
        }
    }

}
