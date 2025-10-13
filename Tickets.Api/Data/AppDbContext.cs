using Microsoft.EntityFrameworkCore;
using Tickets.Api.Models;

namespace Tickets.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) {}

    public DbSet<Ticket> Tickets => Set<Ticket>();
    public DbSet<User> Users => Set<User>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        base.OnModelCreating(b);

        b.Entity<User>()
         .HasIndex(u => u.Email)
         .IsUnique();

        // 👇 relación y FK
        b.Entity<Ticket>()
         .HasOne(t => t.User)
         .WithMany(u => u.Tickets)
         .HasForeignKey(t => t.UserId)
         .OnDelete(DeleteBehavior.Cascade);
    }
}
