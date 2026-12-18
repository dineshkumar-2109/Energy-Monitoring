using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace EnergySaver.Authorization
{
    public static class ClaimsPrincipalExtensions
    {
        public static string? GetUserId(this ClaimsPrincipal user) =>
            user.FindFirstValue(ClaimTypes.NameIdentifier) ?? user.FindFirstValue(JwtRegisteredClaimNames.Sub);
    }
}
