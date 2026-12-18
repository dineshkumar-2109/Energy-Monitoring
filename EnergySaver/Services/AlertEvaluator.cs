using EnergySaver.Models;
using EnergySaver.Repositories.Interfaces;
using EnergySaver.Services.Interfaces;

namespace EnergySaver.Services
{
    // Compares recent consumption with each active alert rule and raises alerts:
    // PeakExceeded – the line used more than the hourly threshold in the last 60 minutes (max one per hour).
    // DailyLimitExceeded – today's (UTC) total is above the daily threshold (max one per day).
    public class AlertEvaluator : IAlertEvaluator
    {
        private readonly IAlertRuleRepository _rules;
        private readonly IAlertRepository _alerts;
        private readonly ILineRepository _lines;
        private readonly TimeProvider _clock;
        private readonly ILogger<AlertEvaluator> _logger;

        public AlertEvaluator(IAlertRuleRepository rules, IAlertRepository alerts, ILineRepository lines,
            TimeProvider clock, ILogger<AlertEvaluator> logger)
        {
            _rules = rules;
            _alerts = alerts;
            _lines = lines;
            _clock = clock;
            _logger = logger;
        }

        public async Task<int> EvaluateAsync(CancellationToken ct = default)
        {
            var rules = await _rules.GetActiveAsync();
            if (rules.Count == 0) return 0;

            var now = _clock.GetUtcNow().UtcDateTime;
            var oneHourAgo = now.AddHours(-1);
            var today = now.Date;
            var lineIds = rules.Select(r => r.LineId).ToList();

            // One query per window instead of one per line.
            var lastHour = await TotalsAsync(oneHourAgo, now, lineIds);
            var todayTotals = await TotalsAsync(today, now, lineIds);

            var raised = 0;
            foreach (var rule in rules)
            {
                ct.ThrowIfCancellationRequested();

                var hourKwh = lastHour.GetValueOrDefault(rule.LineId);
                if (hourKwh > rule.PeakHourlyThresholdKwh &&
                    !await _alerts.ExistsSinceAsync(rule.LineId, AlertType.PeakExceeded, oneHourAgo))
                {
                    Raise(rule, AlertType.PeakExceeded, hourKwh, now);
                    raised++;
                }

                var dayKwh = todayTotals.GetValueOrDefault(rule.LineId);
                if (dayKwh > rule.DailyThresholdKwh &&
                    !await _alerts.ExistsSinceAsync(rule.LineId, AlertType.DailyLimitExceeded, today))
                {
                    Raise(rule, AlertType.DailyLimitExceeded, dayKwh, now);
                    raised++;
                }
            }

            if (raised > 0) await _alerts.SaveChangesAsync();
            return raised;
        }

        private async Task<Dictionary<int, decimal>> TotalsAsync(DateTime from, DateTime to, IReadOnlyCollection<int> lineIds)
        {
            var hourly = await _lines.GetHourlyKwhAsync(from, to, lineIds);
            return hourly.GroupBy(h => h.LineId).ToDictionary(g => g.Key, g => g.Sum(x => x.Kwh));
        }

        private void Raise(AlertRule rule, AlertType type, decimal value, DateTime now)
        {
            _alerts.Add(new Alert
            {
                LineId = rule.LineId,
                Type = type,
                Status = AlertStatus.Active,
                TriggeredValueKwh = value,
                TriggeredAt = now
            });
            _logger.LogInformation("{Type} alert for line {Line}: {Value} kWh", type, rule.Line?.LineName ?? rule.LineId.ToString(), value);
        }
    }

    // Runs IAlertEvaluator on a fixed interval.
    public class AlertMonitorService : BackgroundService
    {
        private static readonly TimeSpan Interval = TimeSpan.FromMinutes(15);

        private readonly IServiceScopeFactory _scopeFactory;
        private readonly ILogger<AlertMonitorService> _logger;

        public AlertMonitorService(IServiceScopeFactory scopeFactory, ILogger<AlertMonitorService> logger)
        {
            _scopeFactory = scopeFactory;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            using var timer = new PeriodicTimer(Interval);
            do
            {
                try
                {
                    using var scope = _scopeFactory.CreateScope();
                    var evaluator = scope.ServiceProvider.GetRequiredService<IAlertEvaluator>();
                    var count = await evaluator.EvaluateAsync(stoppingToken);
                    _logger.LogInformation("Alert check finished, {Count} new alert(s)", count);
                }
                catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
                {
                    break;
                }
                catch (Exception ex)
                {
                    // Never let one failed run (e.g. database briefly unavailable) kill the monitor.
                    _logger.LogError(ex, "Alert check failed");
                }
            } while (await timer.WaitForNextTickAsync(stoppingToken));
        }
    }
}
