using System.ComponentModel.DataAnnotations;

namespace EnergySaver.Models
{
    public class Meter
    {
        [Key]
        public int MeterId { get; set; }

        [Required, MaxLength(100)]
        public string MeterName { get; set; } = string.Empty;

        public int LineId { get; set; }
        public Line Line { get; set; } = null!;

        public ICollection<EnergyReading> Readings { get; set; } = new List<EnergyReading>();
    }
}
