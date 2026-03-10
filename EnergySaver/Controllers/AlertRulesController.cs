using EnergySaver.DTO;
using EnergySaver.Models;
using EnergySaver.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace EnergySaver.Controllers
{


    [ApiController]
    [Route("api/[controller]")]
    public class AlertRulesController : ControllerBase
    {
        private readonly IAlertRuleService _service;

        public AlertRulesController(IAlertRuleService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var rules = await _service.GetAllAsync();
            return Ok(rules);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var rule = await _service.GetByIdAsync(id);
            if (rule == null) return NotFound(new { Message = "No Alert Found" });
            return Ok(rule);
        }

        [HttpPost]
        public async Task<IActionResult> Add([FromBody] AlertRule rule)
        {
            var created = await _service.AddAsync(rule);
            return Ok(created);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] AlertRule rule)
        {
            // enforce RuleId from URL
            rule.RuleId = id;

            var updated = await _service.UpdateAsync(id, rule);
            if (updated == null) return NotFound(new { Message = "Alert rule does not exist" });

            return Ok(updated);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _service.DeleteAsync(id);
            if (!deleted) return NotFound();

            return NoContent();
        }

    }




}
