namespace EnergySaver.Models
{
    // Kind of threshold that was exceeded. Stored as a string in the database.
    public enum AlertType
    {
        PeakExceeded,
        DailyLimitExceeded
    }

    // Lifecycle of an alert. Stored as a string in the database.
    public enum AlertStatus
    {
        Active,
        Acknowledged,
        Resolved
    }

    // Whether an alert rule is evaluated by the background monitors.
    public enum AlertRuleStatus
    {
        Active,
        Inactive
    }
}
