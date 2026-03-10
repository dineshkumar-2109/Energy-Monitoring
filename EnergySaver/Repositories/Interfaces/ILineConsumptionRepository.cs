using EnergySaver.DTO;

namespace EnergySaver.Repositories.Interfaces
{
    public interface ILineConsumptionRepository 
    { 
        Task<object> GetLineMetersWithConsumptionAsync(int lineId, DateTime date); 
        Task<object> GetLineMetersWithConsumptionRangeAsync(int lineId, DateTime startDate, DateTime endDate); 
    }
}
