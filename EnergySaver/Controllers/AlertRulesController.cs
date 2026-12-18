using EnergySaver.Authorization;
using EnergySaver.Dtos;
using EnergySaver.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EnergySaver.Controllers
{
    // Alert thresholds per line. Admins only.
    [ApiController]
    [Route("api/alert-rules")]
    [Authorize(Policy = Policies.AdminOnly)]
    public class AlertRulesController : ControllerBase
    {
        private readonly IAlertRuleService _rules;

        public AlertRulesController(IAlertRuleService rules)
        {
            _rules = rules;
        }

        [HttpGet]
        public async Task<ActionResult<IReadOnlyList<AlertRuleDto>>> GetAll() => Ok(await _rules.GetAllAsync());

        [HttpGet("{id:int}")]
        public async Task<ActionResult<AlertRuleDto>> GetById(int id) => Ok(await _rules.GetByIdAsync(id));

        [HttpPost]
        [ProducesResponseType<AlertRuleDto>(StatusCodes.Status201Created)]
        public async Task<IActionResult> Create(AlertRuleRequest request)
        {
            var rule = await _rules.CreateAsync(request);
            return CreatedAtAction(nameof(GetById), new { id = rule.AlertRuleId }, rule);
        }

        [HttpPut("{id:int}")]
        public async Task<ActionResult<AlertRuleDto>> Update(int id, AlertRuleRequest request) =>
            Ok(await _rules.UpdateAsync(id, request));

        [HttpDelete("{id:int}")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        public async Task<IActionResult> Delete(int id)
        {
            await _rules.DeleteAsync(id);
            return NoContent();
        }
    }
}
