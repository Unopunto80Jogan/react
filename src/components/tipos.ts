export interface Identificable {
  readonly id: number;
}

export interface Columna<T> {
  clave: keyof T & string;
  titulo: string;
  mostrar?: (fila: T) => string;
}