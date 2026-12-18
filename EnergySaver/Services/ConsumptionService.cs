using System.Security.Claims;
using EnergySaver.Authorization;
using EnergySaver.Dtos;
using EnergySaver.Errors;
using EnergySaver.Repositories.Interfaces;
using EnergySaver.Services.Interfaces;

namespace EnergySaver.Services
{
    // Energy consumption figures. All periods are calculated in UTC.
    // "Peak" always means the highest kWh a line used within a single hour (summed across its meters).
    public class ConsumptionService : IConsumptionService
    {
        private static readonly TimeSpan MaxRange = TimeSpan.FromDays(93);

        private readonly ILineRepository _lines;
        private readonly IAlertRepository _alerts;
        private readonly ILineAccessService _access;
        private readonly TimeProvider _clock;

        public ConsumptionService(ILineRepository lines, IAlertRepository alerts, ILineAccessService access, TimeProvider clock)
        {
            _lines = lines;
            _alerts = alerts;
            _access = access;
            _clock = clock;
        }

        private DateTime Now => _clock.GetUtcNow().UtcDateTime;

        public async Task<IReadOnlyList<LineSummaryDto>> GetLineSummariesAsync(ClaimsPrincipal user)
        {
            var allowed = await _access.GetAccessibleLineIdsAsync(user);
            var lines = await _lines.GetLinesAsync(allowed);
            var meterCounts = await _lines.GetMeterCountsAsync(allowed);
            var hourly = await _lines.GetHourlyKwhAsync(Now.Date, Now.AddMinutes(1), allowed);
            var activeAlerts = await _alerts.CountActiveByLineAsync(allowed);

            return lines.Select(line =>
            {
                var rows = hourly.Where(h => h.LineId == line.LineId).ToList();
                return new LineSummaryDto(
                    line.LineId,
                    line.LineName,
                    meterCounts.GetValueOrDefault(line.LineId),
                    Round(rows.Sum(r => r.Kwh)),
                    Round(rows.Count == 0 ? 0 : rows.Max(r => r.Kwh)),
                    activeAlerts.GetValueOrDefault(line.LineId));
            }).ToList();
        }

        public async Task<LineConsumptionDto> GetLineConsumptionAsync(ClaimsPrincipal user, int lineId, DateTime? from, DateTime? to)
        {
            var start = from.HasValue ? AsUtc(from.Value) : Now.Date;
            var end = to.HasValue ? AsUtc(to.Value) : (from.HasValue ? start.AddDays(1) : Now.AddMinutes(1));
            if (start >= end) throw new BadRequestException("'from' must be earlier than 'to'.");
            if (end - start > MaxRange) throw new BadRequestException($"The range cannot be longer than {MaxRange.TotalDays} days.");

            // Check access first, so a Manager cannot tell which line ids exist outside their own lines.
            if (!await _access.CanAccessLineAsync(user, lineId)) throw new ForbiddenException();
            var line = await _lines.GetLineWithMetersAsync(lineId) ?? throw new NotFoundException($"Line {lineId} not found.");

            var perMeter = await _lines.GetKwhByMeterAsync(lineId, start, end);
            var hourly = await _lines.GetHourlyKwhAsync(start, end, new[] { lineId });

            var meters = line.Meters
                .OrderBy(m => m.MeterName)
                .Select(m => new MeterConsumptionDto(m.MeterId, m.MeterName, Round(perMeter.GetValueOrDefault(m.MeterId))))
                .ToList();

            var total = meters.Sum(m => m.TotalKwh);
            var useHourlyTrend = end - start <= TimeSpan.FromDays(2);

            return new LineConsumptionDto(
                line.LineId,
                line.LineName,
                start,
                end,
                Round(total),
                Round(meters.Count == 0 ? 0 : total / meters.Count),
                Round(hourly.Count == 0 ? 0 : hourly.Max(h => h.Kwh)),
                meters.Count,
                meters,
                BuildTrend(hourly, useHourlyTrend));
        }

        public async Task<DashboardSummaryDto> GetDashboardSummaryAsync(ClaimsPrincipal user)
        {
            var hourly = await _lines.GetHourlyKwhAsync(Now.Date, Now.AddMinutes(1));
            var lines = await _lines.GetLinesAsync();
            var activeMeters = await _lines.CountMetersAsync();
            var allowed = await _access.GetAccessibleLineIdsAsync(user);
            var activeAlerts = (await _alerts.CountActiveByLineAsync(allowed)).Values.Sum();

            // Demand variation: how far each line's quietest hour is from its busiest hour today.
            var perLine = hourly.GroupBy(h => h.LineId)
                .Select(g => new { Peak = g.Max(x => x.Kwh), Low = g.Min(x => x.Kwh) })
                .ToList();
            var peakSum = perLine.Sum(x => x.Peak);
            var lowSum = perLine.Sum(x => x.Low);
            var variation = peakSum == 0 ? 0 : (peakSum - lowSum) / peakSum * 100;

            return new DashboardSummaryDto(
                Round(hourly.Sum(h => h.Kwh)),
                Round(variation),
                activeMeters,
                lines.Count,
                activeAlerts);
        }

        public async Task<ConsumptionOverviewDto> GetOverviewAsync(ConsumptionPeriod period)
        {
            var today = Now.Date;
            var start = period switch
            {
                ConsumptionPeriod.Day => today,
                ConsumptionPeriod.Week => today.AddDays(-(((int)today.DayOfWeek + 6) % 7)), // Monday
                ConsumptionPeriod.Month => new DateTime(today.Year, today.Month, 1, 0, 0, 0, DateTimeKind.Utc),
                _ => throw new BadRequestException("Unknown period.")
            };
            var end = Now.AddMinutes(1);

            var lines = await _lines.GetLinesAsync();
            var hourly = await _lines.GetHourlyKwhAsync(start, end);

            var lineTotals = lines
                .Select(l => new LineKwhDto(l.LineId, l.LineName, Round(hourly.Where(h => h.LineId == l.LineId).Sum(h => h.Kwh))))
                .OrderByDescending(l => l.Kwh)
                .ToList();

            var total = lineTotals.Sum(l => l.Kwh);
            return new ConsumptionOverviewDto(
                period,
                start,
                end,
                Round(total),
                Round(lineTotals.Count == 0 ? 0 : total / lineTotals.Count),
                lineTotals.FirstOrDefault(l => l.Kwh > 0),
                lineTotals,
                BuildTrend(hourly, hourlyBuckets: period == ConsumptionPeriod.Day));
        }

        private static IReadOnlyList<TrendPointDto> BuildTrend(IEnumerable<HourlyLineKwh> hourly, bool hourlyBuckets) =>
            hourly
                .GroupBy(h => hourlyBuckets ? h.Hour : h.Hour.Date)
                .OrderBy(g => g.Key)
                .Select(g => new TrendPointDto(DateTime.SpecifyKind(g.Key, DateTimeKind.Utc), Round(g.Sum(x => x.Kwh))))
                .ToList();

        private static decimal Round(decimal value) => Math.Round(value, 2, MidpointRounding.AwayFromZero);

        // Dates from the query string have no time zone; treat them as UTC.
        private static DateTime AsUtc(DateTime value) => value.Kind switch
        {
            DateTimeKind.Utc => value,
            DateTimeKind.Local => value.ToUniversalTime(),
            _ => DateTime.SpecifyKind(value, DateTimeKind.Utc)
        };
    }
}
