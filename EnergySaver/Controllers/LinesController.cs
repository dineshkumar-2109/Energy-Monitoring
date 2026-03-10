using EnergySaver.Models;
using EnergySaver.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace EnergySaver.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LinesController : ControllerBase
    {
        private readonly ILineService _service;

        public LinesController(ILineService service)
        {
            _service = service;
        }

        [HttpGet("consumption/daily")]
        public async Task<IActionResult> GetDailyConsumption()
        {
            var result = await _service.GetDailyConsumptionAsync();
            return Ok(result);
        }

        [HttpGet("consumption/thisweek")]
        public async Task<IActionResult> GetThisWeekConsumption()
        {
            var result = await _service.GetThisWeekConsumptionAsync();
            return Ok(result);
        }

        [HttpGet("consumption/thismonth")]
        public async Task<IActionResult> GetThisMonthConsumption()
        {
            var result = await _service.GetThisMonthConsumptionAsync();
            return Ok(result);
        }
    }

}

