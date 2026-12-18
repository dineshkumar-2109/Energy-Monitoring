using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EnergySaver.Models
{
    public class Alert
    {
        [Key]
        public int AlertId { get; set; }

        public int LineId { get; set; }
        public Line Line { get; set; } = null!;

        public AlertType Type { get; set; }
        public AlertStatus Status { get; set; } = AlertStatus.Active;

        // The measured kWh value that broke the threshold.
        [Column(TypeName = "decimal(18,4)")]
        public decimal TriggeredValueKwh { get; set; }

        // When the alert was raised, in UTC.
        public DateTime TriggeredAt { get; set; }
    }
}
