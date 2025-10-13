using System.Security.Claims;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models; // opcional
using System.Text;
using Tickets.Api.Data;
using Tickets.Api.Models;

var builder = WebApplication.CreateBuilder(args);

// DB
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("Default")));

// JWT
var cfg = builder.Configuration;
var keyBytes = Encoding.UTF8.GetBytes(cfg["Jwt:Key"] ?? "DEV_only_change_me__min_32_chars_secret");

builder.Services.AddAuthentication(o =>
{
    o.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    o.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(o =>
{
    o.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = cfg["Jwt:Issuer"] ?? "tickets-api",
        ValidAudience = cfg["Jwt:Audience"] ?? "tickets-web",
        IssuerSigningKey = new SymmetricSecurityKey(keyBytes)
    };
});

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("web", p => p
        .WithOrigins("http://localhost:4200", "http://localhost:4201")
        .AllowAnyHeader()
        .AllowAnyMethod()
        .AllowCredentials());
});

// Swagger + Controllers
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(o =>
{
    o.SwaggerDoc("v1", new OpenApiInfo { Title = "Tickets API", Version = "v1" });
});
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
var app = builder.Build();

// Middlewares
app.UseSwagger();
app.UseSwaggerUI();
app.UseCors("web");
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// Helper para userId
static int GetUserId(ClaimsPrincipal user)
{
    var id = user.FindFirstValue(ClaimTypes.NameIdentifier);
    if (string.IsNullOrWhiteSpace(id)) throw new UnauthorizedAccessException("No user id in token.");
    return int.Parse(id);
}

// Endpoints de tickets (autenticados)
var tickets = app.MapGroup("/api/tickets").RequireAuthorization();

tickets.MapGet("", async (AppDbContext db, ClaimsPrincipal user, string? estado, int? prioridad) =>
{
    var uid = GetUserId(user);

    var q = db.Tickets.AsQueryable().Where(t => t.UserId == uid);
    if (!string.IsNullOrWhiteSpace(estado)) q = q.Where(t => t.Estado == estado);
    if (prioridad.HasValue) q = q.Where(t => t.Prioridad == prioridad.Value);

    var list = await q.OrderByDescending(t => t.CreadoEn).ToListAsync();
    return Results.Ok(list);
});

tickets.MapGet("{id:int}", async (AppDbContext db, ClaimsPrincipal user, int id) =>
{
    var uid = GetUserId(user);
    var t = await db.Tickets.FindAsync(id);
    if (t is null) return Results.NotFound();
    if (t.UserId != uid) return Results.Forbid();
    return Results.Ok(t);
});

tickets.MapPost("", async (AppDbContext db, ClaimsPrincipal user, Ticket t) =>
{
    var uid = GetUserId(user);
    t.UserId = uid;
    t.CreadoEn = DateTime.UtcNow;

    db.Tickets.Add(t);
    await db.SaveChangesAsync();
    return Results.Created($"/api/tickets/{t.Id}", t);
});

tickets.MapPut("{id:int}", async (AppDbContext db, ClaimsPrincipal user, int id, Ticket input) =>
{
    var uid = GetUserId(user);
    var t = await db.Tickets.FindAsync(id);
    if (t is null) return Results.NotFound();
    if (t.UserId != uid) return Results.Forbid();

    t.Titulo = input.Titulo;
    t.Descripcion = input.Descripcion;
    t.Estado = input.Estado;
    t.Prioridad = input.Prioridad;

    await db.SaveChangesAsync();
    return Results.NoContent();
});

tickets.MapDelete("{id:int}", async (AppDbContext db, ClaimsPrincipal user, int id) =>
{
    var uid = GetUserId(user);
    var t = await db.Tickets.FindAsync(id);
    if (t is null) return Results.NotFound();
    if (t.UserId != uid) return Results.Forbid();

    db.Tickets.Remove(t);
    await db.SaveChangesAsync();
    return Results.NoContent();
});

app.UseSwagger();
app.UseSwaggerUI();

app.UseRouting();
app.UseAuthorization();

app.MapControllers();               // <— IMPORTANTE

app.Run();
