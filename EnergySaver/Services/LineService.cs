using EnergySaver.Models;
using EnergySaver.Repositories.Interfaces;
using EnergySaver.Services.Interfaces;

namespace EnergySaver.Services
{
    public class LineService : ILineService
    {
        private readonly ILineRepository _repo;

        public LineService(ILineRepository repo)
        {
            _repo = repo;
        }

        public async Task<object> GetDailyConsumptionAsync()
        {
            var lines = await _repo.GetAllLinesAsync();
            var start = DateTime.Today;
            var end = DateTime.Now;
            return await BuildConsumptionResult(lines, start, end);
        }

        public async Task<object> GetThisWeekConsumptionAsync()
        {
            var lines = await _repo.GetAllLinesAsync();
            var today = DateTime.Today;
            var diff = (int)today.DayOfWeek - (int)DayOfWeek.Monday;
            if (diff < 0) diff += 7;
            var startOfWeek = today.AddDays(-diff);
            var end = DateTime.Now;
            return await BuildConsumptionResult(lines, startOfWeek, end);
        }

        public async Task<object> GetThisMonthConsumptionAsync()
        {
            var lines = await _repo.GetAllLinesAsync();
            var startOfMonth = new DateTime(DateTime.Today.Year, DateTime.Today.Month, 1);
            var end = DateTime.Now;
            return await BuildConsumptionResult(lines, startOfMonth, end);
        }

        private async Task<object> BuildConsumptionResult(List<Line> lines, DateTime start, DateTime end)
        {
            var lineData = new List<object>();

            foreach (var line in lines)
            {
                var readings = await _repo.GetReadingsForLineAsync(line.LineId, start, end);
                var consumption = readings.Sum(r => r.ConsumedKwh);

                lineData.Add(new
                {
                    lineId = line.LineId,
                    lineName = line.LineName,
                    consumption = Math.Round(consumption, 2)
                });
            }

            var total = lineData.Sum(l => (decimal)((dynamic)l).consumption);
            var avg = lineData.Count > 0 ? total / lineData.Count : 0;
            var peakLine = lineData.OrderByDescending(l => ((dynamic)l).consumption).FirstOrDefault();

            return new
            {
                totalConsumption = Math.Round(total, 2),
                averageConsumption = Math.Round(avg, 2),
                peakConsumption = peakLine != null ? ((dynamic)peakLine).consumption : 0,
                peakLineName = peakLine != null ? ((dynamic)peakLine).lineName : null,
                lines = lineData
            };
        }
    }



}
