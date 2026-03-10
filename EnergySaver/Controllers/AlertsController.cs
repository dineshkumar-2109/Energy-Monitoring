

using EnergySaver.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;
using EnergySaver.Models;

namespace EnergySaver.Controllers
{
   

    [ApiController]
    [Route("api/[controller]")]
    public class AlertsController : ControllerBase
    {
        private readonly IAlertService _service;

        public AlertsController(IAlertService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllAlerts()
        {
            var alerts = await _service.GetAllAlertsAsync();

            if (alerts == null || !alerts.Any())
                return NotFound(new { Message = "No alerts found" });

            return Ok(alerts);
        }
        [HttpGet("lineAlert/{lineId}")]
        public async Task<IActionResult> GetAlertsByLineId(int lineId)
        { 
            var alerts = await _service.GetAlertsByLineIdAsync(lineId); 
            if (alerts == null || !alerts.Any()) return NotFound( new { Message = $"No alerts found for LineId {lineId}" }); 
            return Ok(alerts); 
        }
        [HttpPut("resolve/{alertId}")] 
        public async Task<IActionResult> ResolveAlert(int alertId) 
        { 
            var success = await _service.ResolveAlertAsync(alertId); 
            if (!success) return NotFound(new { Message = $"Alert with ID {alertId} not found" }); 
            return Ok($"Alert {alertId} marked as Resolved"); 
        }
    }

}
