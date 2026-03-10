using EnergySaver.Repositories.Interfaces;
using EnergySaver.Services.Interfaces;

namespace EnergySaver.Services
{
 

    public class LineConsumptionService : ILineConsumptionService
    {
        private readonly ILineConsumptionRepository _repository;

        public LineConsumptionService(ILineConsumptionRepository repository)
        {
            _repository = repository;
        }

        public async Task<object> GetLineWithMetersConsumptionAsync(int lineId, DateTime date)
        {
            return await _repository.GetLineMetersWithConsumptionAsync(lineId, date);
        }
            

        public async Task<object> GetLineWithMetersConsumptionRangeAsync(int lineId, DateTime startDate, DateTime endDate)
        {
            return await _repository.GetLineMetersWithConsumptionRangeAsync(lineId, startDate, endDate);
        }
            
    }

}
