using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EnergySaver.Models
{
    public class EnergyReading
    {
        [Key]
        public int ReadingId { get; set; }

        public int MeterId { get; set; }
        public Meter Meter { get; set; } = null!;

        [Column(TypeName = "decimal(18,4)")]
        public decimal ConsumedKwh { get; set; }

        // When the reading was taken, in UTC.
        public DateTime Timestamp { get; set; }
    }
}
