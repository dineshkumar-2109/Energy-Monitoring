using EnergySaver.Dtos;
using EnergySaver.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace EnergySaver.Controllers
{
    // Plant-wide figures. Available to every logged-in user.
    [ApiController]
    [Route("api/dashboard")]
    public class DashboardController : ControllerBase
    {
        private readonly IConsumptionService _consumption;

        public DashboardController(IConsumptionService consumption)
        {
            _consumption = consumption;
        }

        [HttpGet("summary")]
        public async Task<ActionResult<DashboardSummaryDto>> GetSummary() =>
            Ok(await _consumption.GetDashboardSummaryAsync(User));

        // Consumption per line and over time for today, this week or this month.
        [HttpGet("consumption")]
        public async Task<ActionResult<ConsumptionOverviewDto>> GetConsumption([FromQuery] ConsumptionPeriod period = ConsumptionPeriod.Day) =>
            Ok(await _consumption.GetOverviewAsync(period));
    }
}
