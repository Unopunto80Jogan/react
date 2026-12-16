import { useState } from "react";
import type { Columna, Identificable } from "./tipos";

interface DataTableProps<T extends Identificable> {
  datos: T[];
  columnas: Columna<T>[];
  alGuardar: (id: T["id"], cambios: Partial<T>) => void;
}

export function DataTable<T extends Identificable>({
  datos,
  columnas,
  alGuardar,
}: DataTableProps<T>) {
  const [idEnEdicion, setIdEnEdicion] = useState<T["id"] | null>(null);
  const [borrador, setBorrador] = useState<Partial<T>>({});

  function empezarEdicion(fila: T): void {
    setIdEnEdicion(fila.id);
    setBorrador({});
  }

  function cancelar(): void {
    setIdEnEdicion(null);
    setBorrador({});
  }

  function guardar(id: T["id"]): void {
    alGuardar(id, borrador);
    cancelar();
  }

  function cambiarCampo(fila: T, clave: keyof T & string, texto: string): void {
    const valor = typeof fila[clave] === "number" ? Number(texto) : texto;
    setBorrador((anterior) => ({ ...anterior, [clave]: valor }));
  }

  return (
    <div className="tabla-contenedor">
      <table className="tabla">
        <thead>
          <tr>
            {columnas.map((columna) => (
              <th key={columna.clave}>{columna.titulo}</th>
            ))}
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {datos.map((fila) => {
            const editando = fila.id === idEnEdicion;
            return (
              <tr key={fila.id}>
                {columnas.map((columna) => (
                  <td key={columna.clave} data-label={columna.titulo}>
                    {editando && columna.clave !== "id" ? (
                      <input
                        className="campo"
                        value={String(borrador[columna.clave] ?? fila[columna.clave])}
                        onChange={(evento) => cambiarCampo(fila, columna.clave, evento.target.value)}
                      />
                    ) : (
                      columna.mostrar ? columna.mostrar(fila) : String(fila[columna.clave])
                    )}
                  </td>
                ))}
                <td className="acciones" data-label="Acciones">
                  {editando ? (
                    <>
                      <button className="boton" onClick={() => guardar(fila.id)}>
                        Guardar
                      </button>
                      <button className="boton boton-secundario" onClick={cancelar}>
                        Cancelar
                      </button>
                    </>
                  ) : (
                    <button className="boton" onClick={() => empezarEdicion(fila)}>
                      Editar
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}