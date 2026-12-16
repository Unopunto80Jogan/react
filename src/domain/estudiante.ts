export interface Estudiante {
  readonly id: number;
  nombre: string;
  email: string;
  fechaMatricula: string;
  notaMedia: number;
}

export const estudiantesIniciales: Estudiante[] = [
  { id: 1, nombre: "Ana López", email: "ana@ejemplo.com", fechaMatricula: "2025-09-15", notaMedia: 8.4 },
  { id: 2, nombre: "Luis Pérez", email: "luis@ejemplo.com", fechaMatricula: "2025-10-01", notaMedia: 6.9 },
  { id: 3, nombre: "Marta Ruiz", email: "marta@ejemplo.com", fechaMatricula: "2026-01-12", notaMedia: 9.1 },
];