
using EnergySaver.Models;
using Microsoft.EntityFrameworkCore;

namespace EnergySaver.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        // DbSets for each table
        public DbSet<User> Users { get; set; }
        public DbSet<Line> Lines { get; set; }
        public DbSet<Meter> Meters { get; set; }
        public DbSet<EnergyReading> EnergyReadings { get; set; }
        public DbSet<AlertRule> AlertRules { get; set; }
        public DbSet<Alert> Alerts { get; set; }

        public DbSet<ManagerLine> ManagerLines { get; set; }

    }
}
