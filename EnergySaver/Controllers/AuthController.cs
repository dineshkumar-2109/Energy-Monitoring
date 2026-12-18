using EnergySaver.Authorization;
using EnergySaver.Dtos;
using EnergySaver.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace EnergySaver.Controllers
{
    [ApiController]
    [Route("api/auth")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _auth;

        public AuthController(IAuthService auth)
        {
            _auth = auth;
        }

        // Checks the credentials and sets the HttpOnly auth cookie. The token is never returned in the body.
        [HttpPost("login")]
        [AllowAnonymous]
        [EnableRateLimiting(RateLimits.Login)]
        [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
        [ProducesResponseType<AuthUserDto>(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<IActionResult> Login(LoginRequest request)
        {
            var result = await _auth.LoginAsync(request);
            if (result is null)
                return Problem(statusCode: StatusCodes.Status401Unauthorized, detail: "Invalid email or password.");

            Response.Cookies.Append(AuthCookie.Name, result.Token, AuthCookie.Options(result.ExpiresAt));
            return Ok(result.User);
        }

        [HttpPost("logout")]
        [AllowAnonymous]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        public IActionResult Logout()
        {
            Response.Cookies.Delete(AuthCookie.Name, AuthCookie.Options(DateTimeOffset.UnixEpoch));
            return NoContent();
        }

        // The current user, read from the database (so a deleted user is logged out immediately).
        [HttpGet("me")]
        [ProducesResponseType<AuthUserDto>(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<IActionResult> Me()
        {
            var user = await _auth.GetCurrentUserAsync(User);
            if (user is null)
            {
                Response.Cookies.Delete(AuthCookie.Name, AuthCookie.Options(DateTimeOffset.UnixEpoch));
                return Problem(statusCode: StatusCodes.Status401Unauthorized, detail: "Your session is no longer valid.");
            }
            return Ok(user);
        }
    }
}
