using EnergySaver.Models;

namespace EnergySaver.Services.Interfaces
{

    public interface ILineService
    {
        Task<object> GetDailyConsumptionAsync();
        Task<object> GetThisWeekConsumptionAsync();
        Task<object> GetThisMonthConsumptionAsync();
    }

}
