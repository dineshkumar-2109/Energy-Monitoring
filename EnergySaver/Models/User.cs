using System.ComponentModel.DataAnnotations;

namespace EnergySaver.Models
{
    public class User
    {
        [Key]
        public string Id { get; set; }
        public string UserName { get; set; }
        public string Email { get; set; }
        public string Password { get; set; }
        public string Roles { get; set; }
        public DateTime CreatedAt { get; set; }


    }
}
