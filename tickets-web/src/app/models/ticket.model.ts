export interface Ticket {
  id: number;
  titulo: string;
  descripcion: string;
  estado: 'Abierto' | 'EnProgreso' | 'Cerrado' | string;
  prioridad: number;         // 1..5
  creadoEn: string;          // ISO string
  userId?: number;           // lo pone el server
}
