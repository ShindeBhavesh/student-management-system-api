using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentManagementSystemApi.DTOs.Common;
using StudentManagementSystemApi.DTOs.Students;
using StudentManagementSystemApi.Services.Interfaces;

namespace StudentManagementSystemApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class StudentsController : ControllerBase
{
    private readonly IStudentService _studentService;

    public StudentsController(IStudentService studentService)
    {
        _studentService = studentService;
    }

    /// <summary>
    /// Returns all students.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<List<StudentDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<List<StudentDto>>>> GetAll()
    {
        var students = await _studentService.GetAllAsync();
        var message = students.Count > 0 ? "Students retrieved successfully." : "No students found.";

        var response = ApiResponse<List<StudentDto>>.Success(students, message);

        return Ok(response);
    }

    /// <summary>
    /// Returns a student by ID.
    /// </summary>
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(ApiResponse<StudentDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<StudentDto>>> GetById(int id)
    {
        var student = await _studentService.GetByIdAsync(id);

        var response = ApiResponse<StudentDto>.Success(student, "Student retrieved successfully.");

        return Ok(response);
    }

    /// <summary>
    /// Creates a new student.
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<StudentDto>), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<StudentDto>>> Create([FromBody] CreateStudentRequestDto request)
    {
        var created = await _studentService.CreateAsync(request);
        var response = ApiResponse<StudentDto>.Success(created, "Student created successfully.");

        return CreatedAtAction(nameof(GetById), new { id = created.Id }, response);
    }

    /// <summary>
    /// Updates an existing student.
    /// </summary>
    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(ApiResponse<StudentDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<StudentDto>>> Update(int id, [FromBody] UpdateStudentRequestDto request)
    {
        var updated = await _studentService.UpdateAsync(id, request);
        var response = ApiResponse<StudentDto>.Success(updated, "Student updated successfully.");

        return Ok(response);
    }

    /// <summary>
    /// Deletes a student.
    /// </summary>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<object>>> Delete(int id)
    {
        await _studentService.DeleteAsync(id);

        var response = ApiResponse<object>.Success(null, "Student deleted successfully.");

        return Ok(response);
    }
}
