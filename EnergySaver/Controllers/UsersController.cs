using EnergySaver.Authorization;
using EnergySaver.Dtos;
using EnergySaver.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EnergySaver.Controllers
{
    // User management. Admins only.
    [ApiController]
    [Route("api/users")]
    [Authorize(Policy = Policies.AdminOnly)]
    public class UsersController : ControllerBase
    {
        private readonly IUserService _users;

        public UsersController(IUserService users)
        {
            _users = users;
        }

        [HttpGet]
        public async Task<ActionResult<IReadOnlyList<UserDto>>> GetAll() => Ok(await _users.GetAllAsync());

        [HttpPost]
        [ProducesResponseType<UserDto>(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        public async Task<IActionResult> Create(CreateUserRequest request)
        {
            var user = await _users.CreateAsync(request);
            return StatusCode(StatusCodes.Status201Created, user);
        }

        [HttpDelete("{id}")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        public async Task<IActionResult> Delete(string id)
        {
            await _users.DeleteAsync(id, User.GetUserId()!);
            return NoContent();
        }
    }
}
