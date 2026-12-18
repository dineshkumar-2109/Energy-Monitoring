using System.ComponentModel.DataAnnotations;
using EnergySaver.Models;

namespace EnergySaver.Dtos
{
    public record AlertDto(
        int AlertId,
        int LineId,
        string LineName,
        AlertType Type,
        AlertStatus Status,
        decimal TriggeredValueKwh,
        DateTime TriggeredAt);

    public record AlertRuleDto(
        int AlertRuleId,
        int LineId,
        string LineName,
        decimal PeakHourlyThresholdKwh,
        decimal DailyThresholdKwh,
        AlertRuleStatus Status);

    // Body for creating or updating an alert rule. The id always comes from the URL.
    public record AlertRuleRequest(
        [Range(1, int.MaxValue)] int LineId,
        [Range(typeof(decimal), "0.0001", "1000000000")] decimal PeakHourlyThresholdKwh,
        [Range(typeof(decimal), "0.0001", "1000000000")] decimal DailyThresholdKwh,
        AlertRuleStatus Status);
}
