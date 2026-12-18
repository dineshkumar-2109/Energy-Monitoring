using System.ComponentModel.DataAnnotations;

namespace EnergySaver.Models
{
    public class User
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();

        [Required, MaxLength(100)]
        public string UserName { get; set; } = string.Empty;

        [Required, MaxLength(256)]
        public string Email { get; set; } = string.Empty;

        // Hashed with ASP.NET Core's PasswordHasher. Never store or return the plain password.
        [Required]
        public string PasswordHash { get; set; } = string.Empty;

        // One of Roles.
        [Required, MaxLength(20)]
        public string Role { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }

        public ICollection<ManagerLine> ManagedLines { get; set; } = new List<ManagerLine>();
    }
}
