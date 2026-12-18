using EnergySaver.Authorization;
using EnergySaver.Dtos;
using EnergySaver.Models;
using EnergySaver.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EnergySaver.Controllers
{
    // Alerts. Everyone can read (Managers only for their lines);
    // Admins and the line's Manager can acknowledge or resolve.
    [ApiController]
    [Route("api/alerts")]
    public class AlertsController : ControllerBase
    {
        private readonly IAlertService _alerts;

        public AlertsController(IAlertService alerts)
        {
            _alerts = alerts;
        }

        [HttpGet]
        public async Task<ActionResult<IReadOnlyList<AlertDto>>> GetAlerts([FromQuery] AlertStatus? status, [FromQuery] int? lineId) =>
            Ok(await _alerts.GetAlertsAsync(User, status, lineId));

        [HttpPatch("{alertId:int}/acknowledge")]
        [Authorize(Policy = Policies.AdminOrManager)]
        public async Task<ActionResult<AlertDto>> Acknowledge(int alertId) =>
            Ok(await _alerts.UpdateStatusAsync(User, alertId, AlertStatus.Acknowledged));

        [HttpPatch("{alertId:int}/resolve")]
        [Authorize(Policy = Policies.AdminOrManager)]
        public async Task<ActionResult<AlertDto>> Resolve(int alertId) =>
            Ok(await _alerts.UpdateStatusAsync(User, alertId, AlertStatus.Resolved));
    }
}
