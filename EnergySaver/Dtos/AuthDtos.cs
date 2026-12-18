using System.ComponentModel.DataAnnotations;

namespace EnergySaver.Dtos
{
    public record LoginRequest(
        [Required, EmailAddress, MaxLength(256)] string Email,
        [Required, MaxLength(128)] string Password);

    // The logged-in user as returned by /api/auth/login and /api/auth/me.
    public record AuthUserDto(
        string Id,
        string UserName,
        string Email,
        string Role,
        IReadOnlyList<int> LineIds);

    // Internal result of a successful login: the user plus the signed token for the cookie.
    public record LoginResult(AuthUserDto User, string Token, DateTimeOffset ExpiresAt);
}
