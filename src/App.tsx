import { useEffect, useState } from "react";
import { DataTable } from "./components/DataTable";
import type { Columna } from "./components/tipos";
import type { EstadoCarga } from "./domain/estado-carga";
import type { Estudiante } from "./domain/estudiante";
import { cargarEstudiantes } from "./services/estudiantes-api";
import { diasDesde } from "./utils/fechas";

function describirAntiguedad(estudiante: Estudiante): string {
  const dias = diasDesde(estudiante.fechaMatricula);
  if (dias === null) {
    return `${estudiante.fechaMatricula} (fecha no válida)`;
  }
  if (dias < 0) {
    return `${estudiante.fechaMatricula} (en ${-dias} días)`;
  }
  return `${estudiante.fechaMatricula} (hace ${dias} ${dias === 1 ? "día" : "días"})`;
}

const columnas: Columna<Estudiante>[] = [
  { clave: "nombre", titulo: "Nombre" },
  { clave: "email", titulo: "Correo" },
  { clave: "fechaMatricula", titulo: "Matrícula", mostrar: describirAntiguedad },
  { clave: "notaMedia", titulo: "Nota media" },
];

function describirError(error: unknown): string {
  return error instanceof Error ? error.message : "Error desconocido.";
}

export default function App() {
  const [estado, setEstado] = useState<EstadoCarga<Estudiante[]>>({ tipo: "CARGANDO" });

  useEffect(() => {
    let activo = true;
    cargarEstudiantes()
      .then((datos) => {
        if (activo) setEstado({ tipo: "EXITO", datos });
      })
      .catch((error: unknown) => {
        if (activo) setEstado({ tipo: "ERROR", mensaje: describirError(error) });
      });
    return () => {
      activo = false;
    };
  }, []);

  function recargar(simularFallo: boolean): void {
    setEstado({ tipo: "CARGANDO" });
    cargarEstudiantes(simularFallo)
      .then((datos) => setEstado({ tipo: "EXITO", datos }))
      .catch((error: unknown) => setEstado({ tipo: "ERROR", mensaje: describirError(error) }));
  }

  function guardarCambios(id: Estudiante["id"], cambios: Partial<Estudiante>): void {
    setEstado((anterior) =>
      anterior.tipo === "EXITO"
        ? { tipo: "EXITO", datos: anterior.datos.map((e) => (e.id === id ? { ...e, ...cambios } : e)) }
        : anterior,
    );
  }

  function renderContenido(actual: EstadoCarga<Estudiante[]>) {
    switch (actual.tipo) {
      case "CARGANDO":
        return <p className="mensaje">Cargando estudiantes…</p>;
      case "ERROR":
        return <p className="mensaje mensaje-error">Error: {actual.mensaje}</p>;
      case "EXITO":
        return <DataTable datos={actual.datos} columnas={columnas} alGuardar={guardarCambios} />;
      default: {
        const comprobacionExhaustiva: never = actual;
        throw new Error(`Estado no manejado: ${JSON.stringify(comprobacionExhaustiva)}`);
      }
    }
  }

  return (
    <main className="pagina">
      <h1>Gestión de estudiantes</h1>
      <p className="subtitulo">Edita cualquier fila y guarda los cambios.</p>
      <div className="barra">
        <button className="boton" onClick={() => recargar(false)}>
          Recargar
        </button>
        <button className="boton boton-secundario" onClick={() => recargar(true)}>
          Simular error
        </button>
      </div>
      {renderContenido(estado)}
    </main>
  );
}