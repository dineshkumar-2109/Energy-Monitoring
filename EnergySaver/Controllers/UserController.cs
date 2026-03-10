using System.Text;
using System.Threading.Tasks;
using EnergySaver.DTO;
using EnergySaver.Models;
using EnergySaver.Services;
using EnergySaver.Services.Interfaces;

using Microsoft.AspNetCore.Mvc;


namespace EnergySaver.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UserController : ControllerBase
    {
        private readonly IUserService _userService;

        public UserController(IUserService userService)
        {
            _userService = userService;
        }

        [HttpPost("register")]
        
        public async Task<IActionResult> Register([FromBody] RegisterDto registerDto)
        {
            try
            {
                var user = await _userService.RegisterAsync(registerDto);
                var safeUser = new UserDto
                {
                    Id = user.Id,
                    UserName = user.UserName,
                    Email = user.Email,
                    Roles = user.Roles
                };
                return Ok(new { message = "User registered successfully", safeUser });
            }
            catch (System.Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }
        [HttpPost("login")]
        
        public async Task<IActionResult> Login([FromBody] LoginDto loginDto)
        {
            var result = await _userService.ValidateUserAsync(loginDto);
            if (result is string errorMessage) return Unauthorized(new { message = errorMessage });

            if (result == null)
                return Unauthorized(new { message = "Invalid credentials" });

            dynamic userResult = result;
            var tokenString = userResult.token?.ToString();

            Response.Cookies.Append("AuthToken", tokenString, new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.None,
                Expires = DateTime.UtcNow.AddMonths(1)
            });

            return Ok(new
            {
                id= userResult.id,
                token= tokenString,
                message = "Login successful",
                userName = userResult.username,
                role = userResult.roles
            });
        }

        [HttpGet] // Only Admins can fetch all users
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _userService.GetAllUsersAsync();

            var safeUsers = users.Select(u => new UserDto
            {
                Id = u.Id,
                UserName = u.UserName,
                Email = u.Email,
                Roles = u.Roles
            });

            return Ok(safeUsers);
        }

        
        [HttpPost("logout")]
        public IActionResult Logout()
        {
            Response.Cookies.Delete("AuthToken");
            return Ok(new { message = "Logged out successfully" });
        }
        [HttpDelete("{id}")] 
        public async Task<IActionResult> DeleteUser(string id) 
        { 
            var result = await _userService.DeleteUserAsync(id);
            if (!result) { 
                return NotFound(new { message = "User not found" }); 
            } 
            return Ok(new { message = "User deleted successfully" }); 
        }
        [HttpGet("line/{userId}")]
        public async Task<IActionResult> GetLineForUser(string userId)
        { 
            var lineId = await _userService.GetLineForUserAsync(userId); 
            if (lineId == null) return NotFound(new { Message = $"No line found for user {userId}" });
            return Ok(lineId); 
        }




    }
}

