using System.Security.Claims;
using EnergySaver.Dtos;
using EnergySaver.Models;

namespace EnergySaver.Services.Interfaces
{
    public interface IAuthService
    {
        // Returns null when the email or password is wrong.
        Task<LoginResult?> LoginAsync(LoginRequest request);
        Task<AuthUserDto?> GetCurrentUserAsync(ClaimsPrincipal principal);
    }

    public interface IUserService
    {
        Task<IReadOnlyList<UserDto>> GetAllAsync();
        Task<UserDto> CreateAsync(CreateUserRequest request);
        Task DeleteAsync(string id, string currentUserId);
    }

    public interface IConsumptionService
    {
        Task<IReadOnlyList<LineSummaryDto>> GetLineSummariesAsync(ClaimsPrincipal user);
        Task<LineConsumptionDto> GetLineConsumptionAsync(ClaimsPrincipal user, int lineId, DateTime? from, DateTime? to);
        Task<DashboardSummaryDto> GetDashboardSummaryAsync(ClaimsPrincipal user);
        Task<ConsumptionOverviewDto> GetOverviewAsync(ConsumptionPeriod period);
    }

    public interface IAlertService
    {
        Task<IReadOnlyList<AlertDto>> GetAlertsAsync(ClaimsPrincipal user, AlertStatus? status, int? lineId);
        Task<AlertDto> UpdateStatusAsync(ClaimsPrincipal user, int alertId, AlertStatus newStatus);
    }

    public interface IAlertRuleService
    {
        Task<IReadOnlyList<AlertRuleDto>> GetAllAsync();
        Task<AlertRuleDto> GetByIdAsync(int id);
        Task<AlertRuleDto> CreateAsync(AlertRuleRequest request);
        Task<AlertRuleDto> UpdateAsync(int id, AlertRuleRequest request);
        Task DeleteAsync(int id);
    }

    public interface IAlertEvaluator
    {
        // Checks every active rule and raises peak / daily alerts. Returns the number of new alerts.
        Task<int> EvaluateAsync(CancellationToken ct = default);
    }
}
