using EnergySaver.Data;
using EnergySaver.DTO;
using EnergySaver.Models;
using EnergySaver.Repositories.Interfaces;
using EnergySaver.Services.Interfaces;

namespace EnergySaver.Services
{


    public class AlertRuleService : IAlertRuleService
    {
        private readonly IAlertRuleRepository _repository;

        public AlertRuleService(IAlertRuleRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<object>> GetAllAsync()
        {
            var rules = await _repository.GetAllAsync();
            return rules.Select(r => new {
                r.RuleId,
                r.LineId,
                LineName = r.Line.LineName,
                r.PeakThreshold,
                r.DailyKwhThreshold,
                r.Status
            });
        }

        public async Task<object?> GetByIdAsync(int id)
        {
            var rule = await _repository.GetByIdAsync(id);
            if (rule == null) return null;

            return new
            {
                rule.RuleId,
                rule.LineId,
                LineName = rule.Line.LineName,
                rule.PeakThreshold,
                rule.DailyKwhThreshold,
                rule.Status
            };
        }

        public async Task<object> AddAsync(AlertRule rule)
        {
            var created = await _repository.AddAsync(rule);
            return new
            {
                created.RuleId,
                created.LineId,
                LineName = created.Line.LineName,
                created.PeakThreshold,
                created.DailyKwhThreshold,
                created.Status
            };
        }

        public async Task<object?> UpdateAsync(int id, AlertRule rule)
        {
            var existing = await _repository.GetByIdAsync(id);
            if (existing == null) return null;

            existing.LineId = rule.LineId;
            existing.PeakThreshold = rule.PeakThreshold;
            existing.DailyKwhThreshold = rule.DailyKwhThreshold;
            existing.Status = rule.Status;

            var updated = await _repository.UpdateAsync(existing);
            return new
            {
                updated.RuleId,
                updated.LineId,
                LineName = updated.Line.LineName,
                updated.PeakThreshold,
                updated.DailyKwhThreshold,
                updated.Status
            };
        }

        public async Task<bool> DeleteAsync(int id)
        {
            return await _repository.DeleteAsync(id);
        }
    }




}
