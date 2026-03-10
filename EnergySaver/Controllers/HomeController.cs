using EnergySaver.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace EnergySaver.Controllers
{

    [ApiController]
    [Route("api/[controller]")]
    public class HomeController : ControllerBase
    {
        private readonly IHomeService _service;

        public HomeController(IHomeService service)
        {
            _service = service;
        }

        [HttpGet("summary")]
        public async Task<IActionResult> GetSummary()
        {
            var summary = await _service.GetHomeSummaryAsync();
            return Ok(summary);
        }
    }


}
