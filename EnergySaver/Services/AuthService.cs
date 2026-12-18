using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using EnergySaver.Authorization;
using EnergySaver.Dtos;
using EnergySaver.Models;
using EnergySaver.Repositories.Interfaces;
using EnergySaver.Services.Interfaces;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;

namespace EnergySaver.Services
{
    public class AuthService : IAuthService
    {
        private readonly IUserRepository _users;
        private readonly IPasswordHasher<User> _passwordHasher;
        private readonly IConfiguration _config;
        private readonly TimeProvider _clock;

        public AuthService(IUserRepository users, IPasswordHasher<User> passwordHasher, IConfiguration config, TimeProvider clock)
        {
            _users = users;
            _passwordHasher = passwordHasher;
            _config = config;
            _clock = clock;
        }

        public async Task<LoginResult?> LoginAsync(LoginRequest request)
        {
            var user = await _users.GetByEmailAsync(request.Email.Trim());
            // Same result for "unknown email" and "wrong password" so accounts cannot be enumerated.
            if (user is null) return null;

            var check = _passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
            if (check == PasswordVerificationResult.Failed) return null;

            var expiresAt = _clock.GetUtcNow().Add(AuthCookie.Lifetime);
            var token = CreateToken(user, expiresAt);
            return new LoginResult(ToDto(user), token, expiresAt);
        }

        public async Task<AuthUserDto?> GetCurrentUserAsync(ClaimsPrincipal principal)
        {
            var id = principal.GetUserId();
            if (id is null) return null;
            var user = await _users.GetByIdAsync(id);
            return user is null ? null : ToDto(user);
        }

        private string CreateToken(User user, DateTimeOffset expiresAt)
        {
            var claims = new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.Id),
                new Claim(JwtRegisteredClaimNames.Email, user.Email),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
                new Claim(ClaimTypes.Name, user.UserName),
                new Claim(ClaimTypes.Role, user.Role)
            };

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));
            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"],
                audience: _config["Jwt:Audience"],
                claims: claims,
                expires: expiresAt.UtcDateTime,
                signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256));

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        private static AuthUserDto ToDto(User user) =>
            new(user.Id, user.UserName, user.Email, user.Role, user.ManagedLines.Select(ml => ml.LineId).ToList());
    }
}
