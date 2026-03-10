using EnergySaver.Models;

namespace EnergySaver.Repositories.Interfaces
{
    public interface IEnergyRepository
    {
        Task<List<Line>> GetAllLinesAsync();
        Task<int> GetMeterCountByLineAsync(int lineId);
        Task<decimal> GetPeakReadingByLineAsync(int lineId, DateTime date);
        Task<decimal> GetTotalConsumptionByLineAsync(int lineId, DateTime date);
    }
}
