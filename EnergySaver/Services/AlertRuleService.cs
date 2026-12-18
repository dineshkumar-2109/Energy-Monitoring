using EnergySaver.Dtos;
using EnergySaver.Errors;
using EnergySaver.Models;
using EnergySaver.Repositories.Interfaces;
using EnergySaver.Services.Interfaces;

namespace EnergySaver.Services
{
    public class AlertRuleService : IAlertRuleService
    {
        private readonly IAlertRuleRepository _rules;
        private readonly ILineRepository _lines;

        public AlertRuleService(IAlertRuleRepository rules, ILineRepository lines)
        {
            _rules = rules;
            _lines = lines;
        }

        public async Task<IReadOnlyList<AlertRuleDto>> GetAllAsync() =>
            (await _rules.GetAllAsync()).Select(ToDto).ToList();

        public async Task<AlertRuleDto> GetByIdAsync(int id) =>
            ToDto(await _rules.GetByIdAsync(id) ?? throw new NotFoundException($"Alert rule {id} not found."));

        public async Task<AlertRuleDto> CreateAsync(AlertRuleRequest request)
        {
            await ValidateAsync(request, existingRuleId: null);

            var rule = new AlertRule();
            Apply(rule, request);
            await _rules.AddAsync(rule);
            return ToDto(rule);
        }

        public async Task<AlertRuleDto> UpdateAsync(int id, AlertRuleRequest request)
        {
            var rule = await _rules.GetByIdAsync(id) ?? throw new NotFoundException($"Alert rule {id} not found.");
            await ValidateAsync(request, existingRuleId: id);

            Apply(rule, request);
            await _rules.UpdateAsync(rule);
            return ToDto(rule);
        }

        public async Task DeleteAsync(int id)
        {
            var rule = await _rules.GetByIdAsync(id) ?? throw new NotFoundException($"Alert rule {id} not found.");
            await _rules.DeleteAsync(rule);
        }

        private async Task ValidateAsync(AlertRuleRequest request, int? existingRuleId)
        {
            if (!await _lines.ExistsAsync(request.LineId))
                throw new BadRequestException($"Line {request.LineId} does not exist.");
            if (await _rules.ExistsForLineAsync(request.LineId, existingRuleId))
                throw new ConflictException("This line already has an alert rule. Edit the existing rule instead.");
            if (request.PeakHourlyThresholdKwh > request.DailyThresholdKwh)
                throw new BadRequestException("The hourly peak threshold cannot be higher than the daily threshold.");
        }

        private static void Apply(AlertRule rule, AlertRuleRequest request)
        {
            rule.LineId = request.LineId;
            rule.PeakHourlyThresholdKwh = request.PeakHourlyThresholdKwh;
            rule.DailyThresholdKwh = request.DailyThresholdKwh;
            rule.Status = request.Status;
        }

        private static AlertRuleDto ToDto(AlertRule r) =>
            new(r.AlertRuleId, r.LineId, r.Line?.LineName ?? string.Empty, r.PeakHourlyThresholdKwh, r.DailyThresholdKwh, r.Status);
    }
}
