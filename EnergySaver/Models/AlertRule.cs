using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EnergySaver.Models
{
    // Thresholds that raise alerts for a line. One rule per line.
    public class AlertRule
    {
        [Key]
        public int AlertRuleId { get; set; }

        public int LineId { get; set; }
        public Line Line { get; set; } = null!;

        public AlertRuleStatus Status { get; set; } = AlertRuleStatus.Active;

        // Maximum kWh the whole line may use within one hour.
        [Column(TypeName = "decimal(18,4)")]
        public decimal PeakHourlyThresholdKwh { get; set; }

        // Maximum kWh the whole line may use in one (UTC) day.
        [Column(TypeName = "decimal(18,4)")]
        public decimal DailyThresholdKwh { get; set; }
    }
}
