import { useState } from "react";
import { DataTable } from "./components/DataTable";
import type { Columna } from "./components/tipos";
import { estudiantesIniciales, type Estudiante } from "./domain/estudiante";

const columnas: Columna<Estudiante>[] = [
  { clave: "nombre", titulo: "Nombre" },
  { clave: "email", titulo: "Correo" },
  { clave: "fechaMatricula", titulo: "Matrícula" },
  { clave: "notaMedia", titulo: "Nota media" },
];

export default function App() {
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>(estudiantesIniciales);

  function guardarCambios(id: Estudiante["id"], cambios: Partial<Estudiante>): void {
    setEstudiantes((anteriores) =>
      anteriores.map((e) => (e.id === id ? { ...e, ...cambios } : e)),
    );
  }

  return (
    <main className="pagina">
      <h1>Gestión de estudiantes</h1>
      <p className="subtitulo">Edita cualquier fila y guarda los cambios.</p>
      <DataTable datos={estudiantes} columnas={columnas} alGuardar={guardarCambios} />
    </main>
  );
}