using StudentManagementSystemApi.DTOs.Auth;

namespace StudentManagementSystemApi.Services.Interfaces;

public interface IAuthService
{
    Task<LoginResponseDto> LoginAsync(LoginRequestDto request);
}
