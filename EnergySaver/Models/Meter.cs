using System.ComponentModel.DataAnnotations;

namespace EnergySaver.Models
{
    public class Meter
    {
        [Key]
        public int MeterId { get; set; }
        
        public string MeterName { get; set; }
        public int LineId { get; set; }
        public Line Line { get; set; }

    }
}
