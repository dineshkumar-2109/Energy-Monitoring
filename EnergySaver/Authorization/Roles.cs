namespace EnergySaver.Authorization
{
    // The only roles the application recognises. Use these constants instead of string literals.
    public static class Roles
    {
        public const string Admin = "Admin";
        public const string Manager = "Manager";
        public const string Employee = "Employee";

        public static readonly IReadOnlyList<string> All = new[] { Admin, Manager, Employee };

        public static bool IsValid(string? role) =>
            role is not null && All.Contains(role, StringComparer.Ordinal);
    }

    public static class Policies
    {
        public const string AdminOnly = "AdminOnly";
        public const string AdminOrManager = "AdminOrManager";
    }

    public static class RateLimits
    {
        public const string Login = "Login";
    }
}
