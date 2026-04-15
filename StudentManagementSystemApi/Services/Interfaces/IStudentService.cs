using StudentManagementSystemApi.DTOs.Students;

namespace StudentManagementSystemApi.Services.Interfaces;

public interface IStudentService
{
    Task<List<StudentDto>> GetAllAsync();

    Task<StudentDto> GetByIdAsync(int id);

    Task<StudentDto> CreateAsync(CreateStudentRequestDto request);

    Task<StudentDto> UpdateAsync(int id, UpdateStudentRequestDto request);

    Task DeleteAsync(int id);
}
