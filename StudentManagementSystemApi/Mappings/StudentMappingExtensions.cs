using StudentManagementSystemApi.DTOs.Students;
using StudentManagementSystemApi.Models;

namespace StudentManagementSystemApi.Mappings;

public static class StudentMappingExtensions
{
    public static StudentDto ToDto(this Student student)
    {
        return new StudentDto
        {
            Id = student.Id,
            Name = student.Name,
            Email = student.Email,
            Age = student.Age,
            Course = student.Course,
            CreatedDate = student.CreatedDate
        };
    }

    public static List<StudentDto> ToDtoList(this IEnumerable<Student> students)
    {
        return students.Select(ToDto).ToList();
    }
}
