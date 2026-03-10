using System.ComponentModel.DataAnnotations;

namespace EnergySaver.Models
{
    public class Line
    {
        [Key]
        public int LineId { get; set; }
        public string LineName { get; set; }
    }
}
