using System.ComponentModel.DataAnnotations;

namespace EnergySaver.Models
{
    // Assigns a production line to a user with the Manager role.
    public class ManagerLine
    {
        [Key]
        public int ManagerLineId { get; set; }

        public int LineId { get; set; }
        public Line Line { get; set; } = null!;

        public string UserId { get; set; } = string.Empty;
        public User User { get; set; } = null!;
    }
}
