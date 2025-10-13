namespace Tickets.Api.Models;

public class Ticket
{
    public int Id { get; set; }
    public string Titulo { get; set; } = default!;
    public string Descripcion { get; set; } = default!;
    public string Estado { get; set; } = "Abierto";
    public int Prioridad { get; set; } = 3;
    public DateTime CreadoEn { get; set; } = DateTime.UtcNow;

    // 👇 dueñ@ del ticket
    public int UserId { get; set; }
    public User? User { get; set; }
}
