using System.ComponentModel.DataAnnotations;

namespace EnergySaver.Dtos
{
    public record UserDto(
        string Id,
        string UserName,
        string Email,
        string Role,
        DateTime CreatedAt,
        IReadOnlyList<int> LineIds);

    public record CreateUserRequest(
        [Required, StringLength(100, MinimumLength = 2)] string UserName,
        [Required, EmailAddress, MaxLength(256)] string Email,
        [Required, StringLength(128, MinimumLength = 8),
         RegularExpression(@"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$",
            ErrorMessage = "Password needs upper and lower case letters, a number and a special character.")]
        string Password,
        [Required] string Role,
        // Lines assigned to the user. Only used (and required) for Managers.
        IReadOnlyList<int>? LineIds);
}
