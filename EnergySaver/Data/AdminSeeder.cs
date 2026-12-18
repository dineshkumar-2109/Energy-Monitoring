using EnergySaver.Authorization;
using EnergySaver.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace EnergySaver.Data
{
    // Creates the first Admin account when the database has none, so somebody can log in and create other users.
    // Fill in the "SeedAdmin" section of appsettings.json once, start the API, then clear the password again.
    public static class AdminSeeder
    {
        public static async Task SeedAsync(IServiceProvider services)
        {
            using var scope = services.CreateScope();
            var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();
            var logger = scope.ServiceProvider.GetRequiredService<ILoggerFactory>().CreateLogger("AdminSeeder");

            var email = config["SeedAdmin:Email"];
            var password = config["SeedAdmin:Password"];
            if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password)) return;

            try
            {
                var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                if (await db.Users.AnyAsync(u => u.Role == Roles.Admin)) return;

                var admin = new User
                {
                    UserName = config["SeedAdmin:UserName"] ?? "Administrator",
                    Email = email.Trim().ToLowerInvariant(),
                    Role = Roles.Admin,
                    CreatedAt = DateTime.UtcNow
                };
                admin.PasswordHash = scope.ServiceProvider.GetRequiredService<IPasswordHasher<User>>().HashPassword(admin, password);

                db.Users.Add(admin);
                await db.SaveChangesAsync();
                logger.LogInformation("Created initial admin account {Email}", admin.Email);
            }
            catch (Exception ex)
            {
                logger.LogWarning(ex, "Could not seed the admin account (is the database migrated?)");
            }
        }
    }
}
