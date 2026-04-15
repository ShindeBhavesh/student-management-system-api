using System.IdentityModel.Tokens.Jwt;
using System.Net;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using StudentManagementSystemApi.DTOs.Auth;
using StudentManagementSystemApi.Helpers;
using StudentManagementSystemApi.Logging;
using StudentManagementSystemApi.Services.Interfaces;

namespace StudentManagementSystemApi.Services.Implementations;

public class AuthService : IAuthService
{
    private readonly JwtSettings _jwtSettings;
    private readonly ILogger<AuthService> _logger;

    public AuthService(IOptions<JwtSettings> jwtOptions, ILogger<AuthService> logger)
    {
        _jwtSettings = jwtOptions.Value;
        _logger = logger;
    }

    public Task<LoginResponseDto> LoginAsync(LoginRequestDto request)
    {
        if (!string.Equals(request.Username, _jwtSettings.ValidUsername, StringComparison.Ordinal) ||
            !string.Equals(request.Password, _jwtSettings.ValidPassword, StringComparison.Ordinal))
        {
            _logger.LogWarning(LogEventIds.AuthenticationFailed, "Authentication failed for user {Username}.", request.Username);
            throw new AppException("Invalid username or password.", HttpStatusCode.Unauthorized);
        }

        var tokenHandler = new JwtSecurityTokenHandler();
        var key = Encoding.UTF8.GetBytes(_jwtSettings.Key);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, request.Username),
            new(ClaimTypes.Name, request.Username),
            new(ClaimTypes.Role, "Admin")
        };

        var expiresAt = DateTime.UtcNow.AddMinutes(_jwtSettings.ExpiryMinutes);

        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(claims),
            Expires = expiresAt,
            Issuer = _jwtSettings.Issuer,
            Audience = _jwtSettings.Audience,
            SigningCredentials = new SigningCredentials(
                new SymmetricSecurityKey(key),
                SecurityAlgorithms.HmacSha256Signature)
        };

        var token = tokenHandler.CreateToken(tokenDescriptor);
        var tokenString = tokenHandler.WriteToken(token);

        _logger.LogInformation(LogEventIds.AuthenticationSucceeded, "User {Username} authenticated successfully.", request.Username);

        var response = new LoginResponseDto
        {
            Token = tokenString,
            ExpiresAt = expiresAt
        };

        return Task.FromResult(response);
    }
}
