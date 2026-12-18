using System.Security.Claims;
using EnergySaver.Authorization;
using EnergySaver.Dtos;
using EnergySaver.Errors;
using EnergySaver.Models;
using EnergySaver.Repositories.Interfaces;
using EnergySaver.Services.Interfaces;

namespace EnergySaver.Services
{
    public class AlertService : IAlertService
    {
        private readonly IAlertRepository _alerts;
        private readonly ILineAccessService _access;

        public AlertService(IAlertRepository alerts, ILineAccessService access)
        {
            _alerts = alerts;
            _access = access;
        }

        public async Task<IReadOnlyList<AlertDto>> GetAlertsAsync(ClaimsPrincipal user, AlertStatus? status, int? lineId)
        {
            if (lineId.HasValue && !await _access.CanAccessLineAsync(user, lineId.Value))
                throw new ForbiddenException();

            var allowed = await _access.GetAccessibleLineIdsAsync(user);
            var alerts = await _alerts.GetAsync(allowed, status, lineId);
            return alerts.Select(ToDto).ToList();
        }

        public async Task<AlertDto> UpdateStatusAsync(ClaimsPrincipal user, int alertId, AlertStatus newStatus)
        {
            var alert = await _alerts.GetByIdAsync(alertId) ?? throw new NotFoundException($"Alert {alertId} not found.");
            if (!await _access.CanAccessLineAsync(user, alert.LineId)) throw new ForbiddenException();

            if (alert.Status == AlertStatus.Resolved)
                throw new ConflictException("This alert is already resolved.");
            if (newStatus == AlertStatus.Acknowledged && alert.Status == AlertStatus.Acknowledged)
                throw new ConflictException("This alert is already acknowledged.");

            alert.Status = newStatus;
            await _alerts.SaveChangesAsync();
            return ToDto(alert);
        }

        public static AlertDto ToDto(Alert a) =>
            new(a.AlertId, a.LineId, a.Line?.LineName ?? string.Empty, a.Type, a.Status,
                Math.Round(a.TriggeredValueKwh, 2), DateTime.SpecifyKind(a.TriggeredAt, DateTimeKind.Utc));
    }
}
