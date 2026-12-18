using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;

namespace EnergySaver.Errors
{
    // Base class for expected errors that map to a specific HTTP status.
    public abstract class AppException : Exception
    {
        protected AppException(string message, int statusCode) : base(message) => StatusCode = statusCode;
        public int StatusCode { get; }
    }

    public sealed class NotFoundException(string message) : AppException(message, StatusCodes.Status404NotFound);
    public sealed class ConflictException(string message) : AppException(message, StatusCodes.Status409Conflict);
    public sealed class BadRequestException(string message) : AppException(message, StatusCodes.Status400BadRequest);
    public sealed class ForbiddenException(string message = "You do not have access to this resource.")
        : AppException(message, StatusCodes.Status403Forbidden);

    // Turns every exception into an RFC 7807 ProblemDetails response.
    // Expected errors keep their message; unexpected ones are logged and hidden from the client.
    public sealed class AppExceptionHandler : IExceptionHandler
    {
        private readonly IProblemDetailsService _problemDetails;
        private readonly ILogger<AppExceptionHandler> _logger;

        public AppExceptionHandler(IProblemDetailsService problemDetails, ILogger<AppExceptionHandler> logger)
        {
            _problemDetails = problemDetails;
            _logger = logger;
        }

        public async ValueTask<bool> TryHandleAsync(HttpContext context, Exception exception, CancellationToken ct)
        {
            ProblemDetails problem;
            if (exception is AppException app)
            {
                problem = new ProblemDetails { Status = app.StatusCode, Detail = app.Message };
            }
            else
            {
                _logger.LogError(exception, "Unhandled exception for {Method} {Path}", context.Request.Method, context.Request.Path);
                problem = new ProblemDetails
                {
                    Status = StatusCodes.Status500InternalServerError,
                    Detail = "Something went wrong. Please try again later."
                };
            }

            context.Response.StatusCode = problem.Status!.Value;
            return await _problemDetails.TryWriteAsync(new ProblemDetailsContext
            {
                HttpContext = context,
                ProblemDetails = problem,
                Exception = exception
            });
        }
    }
}
