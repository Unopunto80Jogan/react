export type EstadoCarga<T> =
  | { tipo: "CARGANDO" }
  | { tipo: "EXITO"; datos: T }
  | { tipo: "ERROR"; mensaje: string };