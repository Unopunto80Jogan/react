import { estudiantesIniciales, type Estudiante } from "../domain/estudiante";

function esperar(ms: number): Promise<void> {
  return new Promise((resolver) => setTimeout(resolver, ms));
}

export async function cargarEstudiantes(simularFallo = false): Promise<Estudiante[]> {
  await esperar(800);
  if (simularFallo) {
    throw new Error("No se pudo conectar con el servidor.");
  }
  return estudiantesIniciales.map((estudiante) => ({ ...estudiante }));
}