using Microsoft.AspNetCore.Mvc;
using EnergySaver.Services.Interfaces;
using System;
using System.Threading.Tasks;

namespace EnergySaver.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LineConsumptionController : ControllerBase
    {
        private readonly ILineConsumptionService _service;

        public LineConsumptionController(ILineConsumptionService service)
        {
            _service = service;
        }

        /// <summary>
        /// Get line consumption for a single day (defaults to today).
        /// </summary>
        [HttpGet("consumption/{lineId}")]
        public async Task<IActionResult> GetLineConsumption(int lineId, [FromQuery] DateTime? date)
        {
            var targetDate = date ?? DateTime.Today;
            var result = await _service.GetLineWithMetersConsumptionAsync(lineId, targetDate);

            if (result == null)
                return NotFound(new { Message = $"Line with ID {lineId} not found." });

            return Ok(result);
        }

        /// <summary>
        /// Get line consumption for a date range.
        /// </summary>
        [HttpGet("consumption-range/{lineId}/")]
        public async Task<IActionResult> GetLineConsumptionRange(int lineId, [FromQuery] DateTime startDate, [FromQuery] DateTime endDate)
        {
            if (startDate >= endDate)
                return BadRequest("Start date must be earlier than end date.");

            var result = await _service.GetLineWithMetersConsumptionRangeAsync(lineId, startDate, endDate);

            if (result == null)
                return NotFound(new { Message = $"Line with ID {lineId} not found." });

            return Ok(result);
        }
    }
}

