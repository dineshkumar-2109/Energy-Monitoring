using EnergySaver.Data;
using EnergySaver.Models;
using EnergySaver.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace EnergySaver.Repositories
{
    public class UserRepository : IUserRepository
    {
        private readonly ApplicationDbContext _db;

        public UserRepository(ApplicationDbContext db)
        {
            _db = db;
        }

        public Task<User?> GetByEmailAsync(string email) =>
            _db.Users.Include(u => u.ManagedLines).FirstOrDefaultAsync(u => u.Email == email);

        public Task<User?> GetByIdAsync(string id) =>
            _db.Users.Include(u => u.ManagedLines).FirstOrDefaultAsync(u => u.Id == id);

        public Task<List<User>> GetAllAsync() =>
            _db.Users.AsNoTracking()
                .Include(u => u.ManagedLines)
                .OrderBy(u => u.UserName)
                .ToListAsync();

        public Task<bool> EmailExistsAsync(string email) => _db.Users.AnyAsync(u => u.Email == email);

        public async Task AddAsync(User user)
        {
            _db.Users.Add(user);
            await _db.SaveChangesAsync();
        }

        public async Task DeleteAsync(User user)
        {
            _db.Users.Remove(user); // ManagerLines rows are removed by cascade delete
            await _db.SaveChangesAsync();
        }
    }
}
