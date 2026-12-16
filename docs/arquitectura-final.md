# Arquitectura final: tipado estricto en la tabla de estudiantes

## Objetivo

La aplicación muestra una lista de estudiantes en una tabla editable. El objetivo de diseño es que **los errores más comunes se detecten al compilar y no cuando el usuario ya está usando la aplicación**. Todo el proyecto usa `strict: true`, y `npx tsc --noEmit` debe terminar con 0 errores.

## Estructura

| Carpeta | Contenido |
|---|---|
| `src/domain` | Modelo de datos: `Estudiante` y `EstadoCarga<T>` |
| `src/components` | `DataTable<T>` genérica y los tipos `Columna<T>` e `Identificable` |
| `src/services` | Simulación de la carga de datos (`cargarEstudiantes`) |
| `src/utils` | `diferenciaEnDias`, con luxon y `@types/luxon` |

## 1. Genéricos: `DataTable<T>` y `Columna<T>`

La tabla no sabe nada de estudiantes. Funciona con cualquier tipo `T` que tenga un `id` numérico (`T extends Identificable`).

```ts
export interface Columna<T> {
  clave: keyof T & string;
  titulo: string;
}
```

`keyof T` limita la columna a nombres de propiedades que existen en `T`. Si escribo `clave: "nombr"` en una tabla de estudiantes, el compilador lo rechaza y sugiere `"nombre"`.

**En JavaScript** esa errata no fallaría: `fila["nombr"]` devuelve `undefined` y la tabla muestra una columna vacía. El error lo vería un usuario, no el compilador.

Además, la inferencia evita escribir el tipo a mano: en `<DataTable datos={estudiantes} ... />`, TypeScript deduce que `T` es `Estudiante`.

## 2. Uniones discriminadas: `EstadoCarga<T>`

```ts
export type EstadoCarga<T> =
  | { tipo: "CARGANDO" }
  | { tipo: "EXITO"; datos: T }
  | { tipo: "ERROR"; mensaje: string };
```

La propiedad `tipo` actúa como etiqueta. Dentro de `case "EXITO"` el compilador sabe que existe `datos`, y dentro de `case "ERROR"` sabe que existe `mensaje`. Los estados imposibles (por ejemplo, «cargando» con un mensaje de error) no se pueden construir.

**En JavaScript** se suele modelar con varias variables sueltas (`cargando`, `error`, `datos`), que pueden quedar en combinaciones incoherentes, como `cargando = true` y `error` relleno a la vez. Aquí cada estado lleva solo los datos que le corresponden.

## 3. `never` y exhaustividad

```ts
default: {
  const comprobacionExhaustiva: never = actual;
  throw new Error(`Estado no manejado: ${JSON.stringify(comprobacionExhaustiva)}`);
}
```

Si el `switch` cubre todos los estados, en el `default` ya no queda ninguno posible y `actual` tiene tipo `never`. Si alguien añade un estado nuevo y no lo trata, la asignación falla al compilar.

Lo comprobé añadiendo `{ tipo: "VACIO" }` a la unión: `tsc` dio `Type '{ tipo: "VACIO"; }' is not assignable to type 'never'`.

**En JavaScript** un caso olvidado cae silenciosamente en ningún sitio, y el usuario ve una pantalla en blanco.

## 4. Tipos de utilidad y tipos indexados

- `Partial<T>` modela el borrador de edición de una fila: solo contiene los campos que el usuario ha tocado, no un estudiante completo.
- `T["id"]` es el tipo de la propiedad `id` de `T`, sin repetirlo a mano.
- `readonly id` impide reasignar el identificador en tiempo de compilación.

`alGuardar: (id: T["id"], cambios: Partial<T>) => void` expresa exactamente el contrato: un identificador y un subconjunto de campos de `T`.

## 5. Librería externa tipada

`luxon` está escrita en JavaScript y no incluye tipos, por eso se instala `@types/luxon`.

```ts
export function diferenciaEnDias(desde: string, hasta: string): number
```

La función valida el formato: una fecha inválida lanza un `RangeError` claro en lugar de devolver `NaN` más adelante. Los tipos de `@types/luxon` permiten, además, que el editor autocomplete la API de la librería.

## 6. Limitaciones que conozco

- Los tipos desaparecen al compilar. No validan datos que llegan de fuera (un API real): ahí haría falta validación en tiempo de ejecución, por ejemplo con una librería de esquemas.
- `Number(texto)` en la edición no impide que el usuario escriba un valor no numérico; produciría `NaN`. Es una mejora pendiente.
- La carga de datos está simulada: no hay red real.
