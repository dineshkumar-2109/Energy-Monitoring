using EnergySaver.DTO;
using EnergySaver.Models;
using System.Threading.Tasks;

namespace EnergySaver.Services.Interfaces
{
    public interface IUserService
    {
        Task<User> RegisterAsync(RegisterDto registerDto);
        Task<Object?> ValidateUserAsync(LoginDto loginDto);
        Task<IEnumerable<User>> GetAllUsersAsync();
        Task<bool> DeleteUserAsync(string id);
        Task<int?> GetLineForUserAsync(string userId);
    }
}

