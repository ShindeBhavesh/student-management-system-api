using System.ComponentModel.DataAnnotations;
using StudentManagementSystemApi.Validation;

namespace StudentManagementSystemApi.Models;

public class Student
{
    public int Id { get; set; }

    [Required]
    [StringLength(StudentValidationConstants.NameMaxLength)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(StudentValidationConstants.EmailMaxLength)]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Range(StudentValidationConstants.MinAge, StudentValidationConstants.MaxAge)]
    public int? Age { get; set; }

    [Required]
    [StringLength(StudentValidationConstants.CourseMaxLength)]
    public string Course { get; set; } = string.Empty;

    public DateTime CreatedDate { get; set; }
}
