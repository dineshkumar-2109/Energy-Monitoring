namespace EnergySaver.Services.Interfaces
{
    public interface ILineConsumptionService
    {
        Task<object> GetLineWithMetersConsumptionAsync(int lineId, DateTime date);
        Task<object> GetLineWithMetersConsumptionRangeAsync(int lineId, DateTime startDate, DateTime endDate);
    }
}
