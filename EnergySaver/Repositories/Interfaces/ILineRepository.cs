using EnergySaver.Models;

namespace EnergySaver.Repositories.Interfaces
{

    public interface ILineRepository
    {
        Task<List<Line>> GetAllLinesAsync();
        Task<List<EnergyReading>> GetReadingsForLineAsync(int lineId, DateTime start, DateTime end);
    }

}
