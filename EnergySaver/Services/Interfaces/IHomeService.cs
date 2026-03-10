using EnergySaver.DTO;
namespace EnergySaver.Services.Interfaces
{
    public interface IHomeService
    {
        Task<HomeSummaryDto> GetHomeSummaryAsync();
    }

}
