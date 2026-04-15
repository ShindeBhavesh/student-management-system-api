using System.Net;
using Microsoft.Extensions.Logging;
using StudentManagementSystemApi.DTOs.Students;
using StudentManagementSystemApi.Helpers;
using StudentManagementSystemApi.Logging;
using StudentManagementSystemApi.Mappings;
using StudentManagementSystemApi.Models;
using StudentManagementSystemApi.Repositories.Interfaces;
using StudentManagementSystemApi.Services.Interfaces;

namespace StudentManagementSystemApi.Services.Implementations;

public class StudentService : IStudentService
{
    private readonly IStudentRepository _studentRepository;
    private readonly ILogger<StudentService> _logger;

    public StudentService(IStudentRepository studentRepository, ILogger<StudentService> logger)
    {
        _studentRepository = studentRepository;
        _logger = logger;
    }

    public async Task<List<StudentDto>> GetAllAsync()
    {
        var students = await _studentRepository.GetAllAsync();
        _logger.LogInformation(LogEventIds.StudentRetrieved, "Retrieved {Count} students.", students.Count);
        return students.ToDtoList();
    }

    public async Task<StudentDto> GetByIdAsync(int id)
    {
        var student = await _studentRepository.GetByIdAsync(id);

        if (student == null)
        {
            _logger.LogWarning("Student with ID {Id} was not found.", id);
            throw new AppException("Student not found.", HttpStatusCode.NotFound);
        }

        _logger.LogInformation(LogEventIds.StudentRetrieved, "Student with ID {Id} retrieved.", id);

        return student.ToDto();
    }

    public async Task<StudentDto> CreateAsync(CreateStudentRequestDto request)
    {
        if (await _studentRepository.EmailExistsAsync(request.Email))
        {
            _logger.LogWarning("Attempt to create student with duplicate email {Email}.", request.Email);
            throw new AppException("A student with this email already exists.", HttpStatusCode.BadRequest);
        }

        var student = new Student
        {
            Name = request.Name.Trim(),
            Email = request.Email.Trim(),
            Age = request.Age,
            Course = request.Course.Trim(),
            CreatedDate = DateTime.UtcNow
        };

        await _studentRepository.AddAsync(student);

        _logger.LogInformation(LogEventIds.StudentCreated, "Student with ID {Id} created.", student.Id);

        return student.ToDto();
    }

    public async Task<StudentDto> UpdateAsync(int id, UpdateStudentRequestDto request)
    {
        var student = await _studentRepository.GetByIdAsync(id);

        if (student == null)
        {
            _logger.LogWarning("Attempt to update non-existent student with ID {Id}.", id);
            throw new AppException("Student not found.", HttpStatusCode.NotFound);
        }

        if (!string.Equals(student.Email, request.Email, StringComparison.OrdinalIgnoreCase) &&
            await _studentRepository.EmailExistsAsync(request.Email, id))
        {
            _logger.LogWarning(
                "Attempt to update student {Id} with duplicate email {Email}.",
                id,
                request.Email);
            throw new AppException("A student with this email already exists.", HttpStatusCode.BadRequest);
        }

        student.Name = request.Name.Trim();
        student.Email = request.Email.Trim();
        student.Age = request.Age;
        student.Course = request.Course.Trim();

        await _studentRepository.UpdateAsync(student);

        _logger.LogInformation(LogEventIds.StudentUpdated, "Student with ID {Id} updated.", id);

        return student.ToDto();
    }

    public async Task DeleteAsync(int id)
    {
        var student = await _studentRepository.GetByIdAsync(id);

        if (student == null)
        {
            _logger.LogWarning("Attempt to delete non-existent student with ID {Id}.", id);
            throw new AppException("Student not found.", HttpStatusCode.NotFound);
        }

        await _studentRepository.DeleteAsync(student);

        _logger.LogInformation(LogEventIds.StudentDeleted, "Student with ID {Id} deleted.", id);
    }
}
