// C:\work\tickets-solution\Tickets.Api\Models\AuthDtos.cs
namespace Tickets.Api.Models;

public class RegisterDto
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string? Name { get; set; }
}

public class LoginDto
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public class AuthResponse
{
    public string Token { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = "User";

    public AuthResponse() { }
    public AuthResponse(string token, string email, string role)
    {
        Token = token; Email = email; Role = role;
    }
}
