using System.Collections.Generic;
using System.Threading.Tasks;
using EnergySaver.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace EnergySaver.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EnergyController : ControllerBase
    {
        private readonly IEnergyService _service;

        public EnergyController(IEnergyService service)
        {
            _service = service;
        }

        // ✅ Get consumption for a single line (defaults to today's date inside service)
        [HttpGet("line/{lineId}")]
        public async Task<IActionResult> GetLineConsumption(int lineId)
        {
            var result = await _service.GetLineConsumptionAsync(lineId);
            if (result == null)
                return NotFound(new { Message = "Not foun anything for the line" });

            return Ok(result);
        }

        // ✅ Get consumption for all lines (defaults to today's date inside service)
        [HttpGet("lines")]
        public async Task<IActionResult> GetAllLinesConsumption()
        {
            var result = await _service.GetAllLinesConsumptionAsync();
            return Ok(result);
        }
    }
}
