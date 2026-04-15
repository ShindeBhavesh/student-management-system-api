using System.Collections.Generic;

namespace StudentManagementSystemApi.DTOs.Common;

public class ApiResponse<T>
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public T? Data { get; set; }

    public List<string>? Errors { get; set; }

    public static ApiResponse<T> Success(T? data, string message) => new()
    {
        Success = true,
        Message = message,
        Data = data,
        Errors = null
    };

    public static ApiResponse<T> Failure(string message, List<string>? errors = null) => new()
    {
        Success = false,
        Message = message,
        Errors = errors,
        Data = default
    };
}
