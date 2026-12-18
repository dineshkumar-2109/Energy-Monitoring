using EnergySaver.Authorization;
using EnergySaver.Dtos;
using EnergySaver.Errors;
using EnergySaver.Models;
using EnergySaver.Repositories.Interfaces;
using EnergySaver.Services.Interfaces;
using Microsoft.AspNetCore.Identity;

namespace EnergySaver.Services
{
    public class UserService : IUserService
    {
        private readonly IUserRepository _users;
        private readonly ILineRepository _lines;
        private readonly IPasswordHasher<User> _passwordHasher;
        private readonly TimeProvider _clock;

        public UserService(IUserRepository users, ILineRepository lines, IPasswordHasher<User> passwordHasher, TimeProvider clock)
        {
            _users = users;
            _lines = lines;
            _passwordHasher = passwordHasher;
            _clock = clock;
        }

        public async Task<IReadOnlyList<UserDto>> GetAllAsync()
        {
            var users = await _users.GetAllAsync();
            return users.Select(ToDto).ToList();
        }

        public async Task<UserDto> CreateAsync(CreateUserRequest request)
        {
            if (!Roles.IsValid(request.Role))
                throw new BadRequestException($"Role must be one of: {string.Join(", ", Roles.All)}.");

            var email = request.Email.Trim().ToLowerInvariant();
            if (await _users.EmailExistsAsync(email))
                throw new ConflictException("A user with this email already exists.");

            var lineIds = request.LineIds?.Distinct().ToList() ?? new List<int>();
            if (request.Role == Roles.Manager)
            {
                if (lineIds.Count == 0)
                    throw new BadRequestException("Assign at least one line to a Manager.");

                var existing = await _lines.GetExistingLineIdsAsync(lineIds);
                var missing = lineIds.Except(existing).ToList();
                if (missing.Count > 0)
                    throw new BadRequestException($"Unknown line id(s): {string.Join(", ", missing)}.");
            }
            else
            {
                lineIds.Clear(); // only Managers are assigned to lines
            }

            var user = new User
            {
                UserName = request.UserName.Trim(),
                Email = email,
                Role = request.Role,
                CreatedAt = _clock.GetUtcNow().UtcDateTime,
                ManagedLines = lineIds.Select(id => new ManagerLine { LineId = id }).ToList()
            };
            user.PasswordHash = _passwordHasher.HashPassword(user, request.Password);

            await _users.AddAsync(user);
            return ToDto(user);
        }

        public async Task DeleteAsync(string id, string currentUserId)
        {
            if (id == currentUserId)
                throw new BadRequestException("You cannot delete your own account.");

            var user = await _users.GetByIdAsync(id) ?? throw new NotFoundException("User not found.");
            await _users.DeleteAsync(user);
        }

        private static UserDto ToDto(User u) =>
            new(u.Id, u.UserName, u.Email, u.Role, DateTime.SpecifyKind(u.CreatedAt, DateTimeKind.Utc), u.ManagedLines.Select(ml => ml.LineId).ToList());
    }
}
