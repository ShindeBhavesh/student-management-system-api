namespace StudentManagementSystemApi.Helpers;

public class JwtSettings
{
    public string Key { get; set; } = string.Empty;

    public string Issuer { get; set; } = string.Empty;

    public string Audience { get; set; } = string.Empty;

    public int ExpiryMinutes { get; set; } = 60;

    // Development-only, simple authentication settings.
    public string ValidUsername { get; set; } = "admin";

    public string ValidPassword { get; set; } = "Admin@123";
}
