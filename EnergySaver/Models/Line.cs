using System.ComponentModel.DataAnnotations;

namespace EnergySaver.Models
{
    // A production line. Each line has one or more energy meters.
    public class Line
    {
        [Key]
        public int LineId { get; set; }

        [Required, MaxLength(100)]
        public string LineName { get; set; } = string.Empty;

        public ICollection<Meter> Meters { get; set; } = new List<Meter>();
    }
}
