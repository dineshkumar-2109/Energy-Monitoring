namespace EnergySaver.Authorization
{
    public static class AuthCookie
    {
        public const string Name = "AuthToken";

        // How long a login stays valid (token and cookie use the same lifetime).
        public static readonly TimeSpan Lifetime = TimeSpan.FromHours(8);

        public static CookieOptions Options(DateTimeOffset expires) => new()
        {
            HttpOnly = true,      // not readable from JavaScript (XSS protection)
            Secure = true,        // HTTPS only
            SameSite = SameSiteMode.Strict, // not sent on cross-site requests (CSRF protection)
            Expires = expires,
            Path = "/"
        };
    }
}
