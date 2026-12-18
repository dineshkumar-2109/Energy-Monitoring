using EnergySaver.Authorization;
using EnergySaver.Dtos;
using EnergySaver.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EnergySaver.Controllers
{
    // Production lines. Admins see every line, Managers only their own.
    [ApiController]
    [Route("api/lines")]
    [Authorize(Policy = Policies.AdminOrManager)]
    public class LinesController : ControllerBase
    {
        private readonly IConsumptionService _consumption;
        private readonly IAlertService _alerts;

        public LinesController(IConsumptionService consumption, IAlertService alerts)
        {
            _consumption = consumption;
            _alerts = alerts;
        }

        // Lines with today's consumption, peak hour and open alerts.
        [HttpGet]
        public async Task<ActionResult<IReadOnlyList<LineSummaryDto>>> GetLines() =>
            Ok(await _consumption.GetLineSummariesAsync(User));

        // Consumption of a line and its meters. Defaults to today (UTC) when no range is given.
        [HttpGet("{lineId:int}/consumption")]
        public async Task<ActionResult<LineConsumptionDto>> GetConsumption(int lineId, [FromQuery] DateTime? from, [FromQuery] DateTime? to) =>
            Ok(await _consumption.GetLineConsumptionAsync(User, lineId, from, to));

        [HttpGet("{lineId:int}/alerts")]
        public async Task<ActionResult<IReadOnlyList<AlertDto>>> GetAlerts(int lineId) =>
            Ok(await _alerts.GetAlertsAsync(User, status: null, lineId));
    }
}
