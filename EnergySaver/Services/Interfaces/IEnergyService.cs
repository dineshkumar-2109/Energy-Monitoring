using EnergySaver.DTO;
namespace EnergySaver.Services.Interfaces
  
{
    public interface IEnergyService
    {
        Task<LinesDto> GetLineConsumptionAsync(int lineId);
        Task<List<LinesDto>> GetAllLinesConsumptionAsync();
    }
}
