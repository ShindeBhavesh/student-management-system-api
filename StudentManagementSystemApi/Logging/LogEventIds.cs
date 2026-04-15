using Microsoft.Extensions.Logging;

namespace StudentManagementSystemApi.Logging;

/// <summary>
/// Central definition of log event IDs used across the application.
/// Using strongly-typed event IDs helps with log filtering and analysis.
/// </summary>
public static class LogEventIds
{
    public static readonly EventId StudentRetrieved = new(1000, nameof(StudentRetrieved));
    public static readonly EventId StudentCreated = new(1001, nameof(StudentCreated));
    public static readonly EventId StudentUpdated = new(1002, nameof(StudentUpdated));
    public static readonly EventId StudentDeleted = new(1003, nameof(StudentDeleted));

    public static readonly EventId AuthenticationSucceeded = new(2000, nameof(AuthenticationSucceeded));
    public static readonly EventId AuthenticationFailed = new(2001, nameof(AuthenticationFailed));
}
