using EnergySaver.Models;

namespace EnergySaver.Repositories.Interfaces
{
    public interface IUserRepository
    {
        Task<User> AddUserAsync(User user); 
        Task<User> GetUserByEmailAsync(string email);
        Task<IEnumerable<User>> GetAllUsersAsync();
        Task DeleteAsync(User user);
        Task<User?> GetByIdAsync(string id);
        Task<int?> GetLineIdByUserIdAsync(string userId);
    }
}
