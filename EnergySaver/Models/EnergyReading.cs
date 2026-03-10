using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EnergySaver.Models
{
    public class EnergyReading
    {
        [Key]
        public int ReadingId { get; set; }
        public int MeterId { get; set; }
        public Meter Meter { get; set; }
        [Column(TypeName = "decimal(18,4)")]
        public decimal ConsumedKwh { get; set; }
        public DateTime TimeStamp { get; set; }
    }
}
