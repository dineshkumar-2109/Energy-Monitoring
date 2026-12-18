namespace EnergySaver.Dtos
{
    // Time window used by the dashboard.
    public enum ConsumptionPeriod
    {
        Day,
        Week,
        Month
    }

    // One point in a time series. Timestamp is the start of the hour or day (UTC).
    public record TrendPointDto(DateTime Timestamp, decimal Kwh);

    public record LineKwhDto(int LineId, string LineName, decimal Kwh);

    // A line with today's figures, used for the lines overview.
    public record LineSummaryDto(
        int LineId,
        string LineName,
        int MeterCount,
        decimal TodayKwh,
        decimal PeakHourlyKwh,
        int ActiveAlerts);

    public record MeterConsumptionDto(int MeterId, string MeterName, decimal TotalKwh);

    // Consumption of one line (and each of its meters) for a time range.
    public record LineConsumptionDto(
        int LineId,
        string LineName,
        DateTime From,
        DateTime To,
        decimal TotalKwh,
        decimal AverageKwhPerMeter,
        decimal PeakHourlyKwh,
        int MeterCount,
        IReadOnlyList<MeterConsumptionDto> Meters,
        IReadOnlyList<TrendPointDto> Trend);

    // Plant-wide figures for the dashboard header.
    public record DashboardSummaryDto(
        decimal TodayKwh,
        decimal DemandVariationPercent,
        int ActiveMeters,
        int LineCount,
        int ActiveAlerts);

    // Consumption across all lines for the selected period.
    public record ConsumptionOverviewDto(
        ConsumptionPeriod Period,
        DateTime From,
        DateTime To,
        decimal TotalKwh,
        decimal AverageKwhPerLine,
        LineKwhDto? PeakLine,
        IReadOnlyList<LineKwhDto> Lines,
        IReadOnlyList<TrendPointDto> Trend);
}
