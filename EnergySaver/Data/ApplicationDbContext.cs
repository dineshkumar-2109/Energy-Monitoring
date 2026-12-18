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

        public DbSet<User> Users => Set<User>();
        public DbSet<Line> Lines => Set<Line>();
        public DbSet<Meter> Meters => Set<Meter>();
        public DbSet<EnergyReading> EnergyReadings => Set<EnergyReading>();
        public DbSet<AlertRule> AlertRules => Set<AlertRule>();
        public DbSet<Alert> Alerts => Set<Alert>();
        public DbSet<ManagerLine> ManagerLines => Set<ManagerLine>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            modelBuilder.Entity<User>()
                .HasMany(u => u.ManagedLines)
                .WithOne(ml => ml.User)
                .HasForeignKey(ml => ml.UserId);

            modelBuilder.Entity<Line>()
                .HasMany(l => l.Meters)
                .WithOne(m => m.Line)
                .HasForeignKey(m => m.LineId);

            modelBuilder.Entity<Meter>()
                .HasMany(m => m.Readings)
                .WithOne(r => r.Meter)
                .HasForeignKey(r => r.MeterId);

            // Almost every query filters readings by meter and time range.
            modelBuilder.Entity<EnergyReading>()
                .HasIndex(r => new { r.MeterId, r.Timestamp });

            // Enums are stored as readable strings ("PeakExceeded", "Active", ...).
            modelBuilder.Entity<Alert>().Property(a => a.Type).HasConversion<string>().HasMaxLength(30);
            modelBuilder.Entity<Alert>().Property(a => a.Status).HasConversion<string>().HasMaxLength(20);
            modelBuilder.Entity<Alert>().HasIndex(a => new { a.LineId, a.TriggeredAt });
            modelBuilder.Entity<AlertRule>().Property(r => r.Status).HasConversion<string>().HasMaxLength(20);
        }
    }
}
