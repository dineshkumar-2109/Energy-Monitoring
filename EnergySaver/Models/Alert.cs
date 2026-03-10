using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Runtime.CompilerServices;

namespace EnergySaver.Models
{
    public class Alert
    {
        [Key]
        public int AlertId { get; set; }
        public int LineId { get; set; }
        public Line Line { get; set; }

        [Column(TypeName = "decimal(18,4)")]
        public decimal TriggeredValue { get; set; }
        public DateTime AlertTime { get; set; }
        public string Type { get; set; }
        public string Status { get; set; }
    }
}
