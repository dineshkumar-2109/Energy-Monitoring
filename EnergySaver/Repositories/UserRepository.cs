using System.Threading.Tasks;
using EnergySaver.Models;
using EnergySaver.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;
using EnergySaver.Data;
namespace EnergySaver.Repositories
{
    public class UserRepository : IUserRepository
    {
        private readonly ApplicationDbContext _context;

        public UserRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<User> AddUserAsync(User user)
        {

            _context.Set<User>().Add(user);
            await _context.SaveChangesAsync();
            return user;
        }

        public async Task<User> GetUserByEmailAsync(string email)
        {
            return await _context.Set<User>().FirstOrDefaultAsync(u => u.Email == email);
        }
        public async Task<IEnumerable<User>> GetAllUsersAsync() 
        { 
            return await _context.Users.ToListAsync(); 
        }
        public async Task<User?> GetByIdAsync(string id)
        { 
            return await _context.Users.FindAsync(id);
        }
        public async Task DeleteAsync(User user)
        { 
            _context.Users.Remove(user); 
            await _context.SaveChangesAsync(); 
        }
        public async Task<int?> GetLineIdByUserIdAsync(string userId) 
        { 
            return await _context.ManagerLines.Where(ml => ml.UserId == userId)
                .Select(ml => (int?)ml.LineId)
                .FirstOrDefaultAsync();
        }
    }
}
