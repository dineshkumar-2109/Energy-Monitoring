using EnergySaver.Repositories.Interfaces;
using EnergySaver.Services.Interfaces;
using EnergySaver.DTO;


namespace EnergySaver.Services
{

    public class HomeService : IHomeService
    {
        private readonly IHomeRepository _repository;

        public HomeService(IHomeRepository repository)
        {
            _repository = repository;
        }

        public Task<HomeSummaryDto> GetHomeSummaryAsync()
        {
            return _repository.GetHomeSummaryAsync();
        }
    }


}
