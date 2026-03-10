using EnergySaver.DTO;
using EnergySaver.Repositories;
using EnergySaver.Repositories.Interfaces;
using EnergySaver.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace EnergySaver.Services
{
    

    public class EnergyService : IEnergyService
    {
        private readonly IEnergyRepository _repository;

        public EnergyService(IEnergyRepository repository)
        {
            _repository = repository;
        }

        public async Task<LinesDto> GetLineConsumptionAsync(int lineId)
        {
            var date =DateTime.Today;
            var meterCount = await _repository.GetMeterCountByLineAsync(lineId);
            var peak = await _repository.GetPeakReadingByLineAsync(lineId, date);
            var total = await _repository.GetTotalConsumptionByLineAsync(lineId, date);

            return new LinesDto
            {
                LineId = lineId,
                MeterCount = meterCount,
                PeakReading = peak,
                TotalConsumption = total
            };
        }

        public async Task<List<LinesDto>> GetAllLinesConsumptionAsync()
        {
            
            var results = new List<LinesDto>();
            var lineIds = await _repository.GetAllLinesAsync(); ; 
            foreach (var lineId in lineIds) 
            {
                results.Add(await GetLineConsumptionAsync(lineId.LineId)); 
            }
            return results;
        }
    }

}
