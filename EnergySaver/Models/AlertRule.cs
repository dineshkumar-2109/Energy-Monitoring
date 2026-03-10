using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Mvc.ModelBinding.Validation;

namespace EnergySaver.Models
{
    public class AlertRule
    {
        [Key]
        public int RuleId { get; set; }
        public int LineId { get; set; }
        [JsonIgnore]
        [ValidateNever]

        public Line Line { get; set; }
        public string Status { get; set; }
        [Column(TypeName = "decimal(18,4)")]
        public Decimal PeakThreshold { get; set; }
        [Column(TypeName = "decimal(18,4)")]
        public Decimal DailyKwhThreshold { get; set; }
    }
}
