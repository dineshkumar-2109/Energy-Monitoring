using EnergySaver.DTO;
namespace EnergySaver.Repositories.Interfaces
{
    public interface IHomeRepository
    {
        Task<HomeSummaryDto> GetHomeSummaryAsync();
    }

}
