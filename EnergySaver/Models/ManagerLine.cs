
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using EnergySaver.Models;

namespace EnergySaver.Models
{
    public class ManagerLine
    {
        [Key]
        public int MLineId { get; set; }

        // FK to Line (int)
        
        public int LineId { get; set; }
        public Line Line { get; set; } 

        // FK to User (string)
        
        public string UserId { get; set; } 
        public User User { get; set; } 
    }
}
