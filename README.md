# Gestión de estudiantes: tabla genérica con TypeScript estricto

Aplicación React + Vite + TypeScript que muestra y edita una lista de estudiantes. Es la práctica de la Fase 4 del curso: el foco no está en la interfaz, sino en **cómo el sistema de tipos de TypeScript evita errores en tiempo de ejecución** mediante genéricos, uniones discriminadas, comprobación exhaustiva con `never` y tipos de utilidad.

**Demo en producción:** <https://react-flax-nine-17.vercel.app/>

| Comprobación | Estado |
|---|---|
| `npx tsc --noEmit` | 0 errores (modo `strict`) |
| `npm run lint` | 0 avisos |
| `npm run build` | Compila |

## Vista previa

| Tabla | Edición de una fila |
|---|---|
| ![Tabla de estudiantes](docs/img/tabla.png) | ![Edición de una fila](docs/img/edicion.png) |

| Estado de error | Vista móvil (390 px) |
|---|---|
| ![Estado de error](docs/img/error.png) | ![Vista móvil](docs/img/movil.png) |

## Qué demuestra este proyecto

1. **Genéricos.** `DataTable<T>` sirve para cualquier tipo de dato con `id`. Las columnas solo pueden nombrar propiedades que existen en `T` (`keyof T`).
2. **Uniones discriminadas.** `EstadoCarga<T>` modela «cargando», «éxito» y «error», cada uno con sus propios datos y sin combinaciones imposibles.
3. **Exhaustividad con `never`.** Si se añade un estado nuevo y no se trata, el compilador falla.
4. **Tipos de utilidad.** `Partial<T>` modela el borrador de edición de una fila; `T["id"]` reutiliza el tipo del identificador.
5. **Librería externa tipada.** `luxon` junto con `@types/luxon` en funciones estrictas (`diferenciaEnDias`, `diasDesde`). La tabla las usa para mostrar cuántos días hace que se matriculó cada estudiante, mediante la propiedad opcional `mostrar` de `Columna<T>`.

La explicación detallada, con comparaciones frente a JavaScript, está en [`docs/arquitectura-final.md`](docs/arquitectura-final.md).

## Requisitos

- Node.js 20.19+ o 22.12+ (requisito de Vite; probado con 26.15.0)
- npm 10 o superior (probado con 11.21.3)

## Puesta en marcha

```powershell
git clone https://github.com/Unopunto80Jogan/react.git
cd react
npm ci
npm run dev
```

Salida esperada de `npm run dev`:

```
> react-practica@0.0.0 dev
> vite

  VITE v8.4.4  ready in 390 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

Abre `http://localhost:5173`. Los tiempos y el número de puerto pueden variar.

## Comandos disponibles

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga en caliente |
| `npm run typecheck` | Comprueba los tipos sin generar archivos (`tsc --noEmit`) |
| `npm run lint` | Analiza el código con ESLint |
| `npm run build` | Comprueba los tipos y genera la versión de producción en `dist/` |
| `npm run preview` | Sirve la versión de `dist/` localmente |

## Verificación

### Tipos

```powershell
npm run typecheck
```

```
> react-practica@0.0.0 typecheck
> tsc --noEmit
```

Sin líneas de error: 0 errores.

### Lint

```powershell
npm run lint
```

```
> react-practica@0.0.0 lint
> eslint .
```

### Compilación de producción

```powershell
npm run build
```

```
> react-practica@0.0.0 build
> tsc --noEmit && vite build

vite v8.4.4 building client environment for production...
✓ 21 modules transformed.
computing gzip size...
dist/index.html                   0.45 kB │ gzip:  0.28 kB
dist/assets/index-uD7otGcd.css    2.56 kB │ gzip:  1.04 kB
dist/assets/index-7ov0CIsk.js   293.32 kB │ gzip: 91.80 kB

✓ built in 520ms
```

Los nombres con el sufijo (`CG_YlfIz`, `BxSae7DP`) son *hashes* del contenido y cambian si cambia el código; los tiempos varían de una máquina a otra.

## Pruebas negativas: el compilador como red de seguridad

Estas comprobaciones demuestran que los tipos detectan errores antes de ejecutar. Cada una se hizo, se observó el error y se revirtió.

### 1. Una columna que no existe

En `src/App.tsx`, cambiar `clave: "nombre"` por `clave: "nombr"`:

```
src/App.tsx:7:5 - error TS2820: Type '"nombr"' is not assignable to type '"id" | "nombre" | "email" | "fechaMatricula" | "notaMedia"'. Did you mean '"nombre"'?

7   { clave: "nombr", titulo: "Nombre" },
      ~~~~~

Found 1 error in src/App.tsx:7
```

En JavaScript puro, esa errata produciría una columna vacía sin ningún aviso.

### 2. Un estado sin tratar

Añadir `| { tipo: "VACIO" }` a `EstadoCarga<T>` sin tratarlo en el `switch`:

```
src/App.tsx:60:15 - error TS2322: Type '{ tipo: "VACIO"; }' is not assignable to type 'never'.

60         const comprobacionExhaustiva: never = actual;
                 ~~~~~~~~~~~~~~~~~~~~~~

Found 1 error in src/App.tsx:60
```

## Estructura del proyecto

```
src/
├── App.tsx                      Estado de carga y composición de la pantalla
├── components/
│   ├── DataTable.tsx            Tabla genérica con edición de filas
│   └── tipos.ts                 Columna<T> e Identificable
├── domain/
│   ├── estudiante.ts            Modelo Estudiante y datos de ejemplo
│   └── estado-carga.ts          Unión discriminada genérica EstadoCarga<T>
├── services/
│   └── estudiantes-api.ts       Carga simulada con retardo y fallo opcional
└── utils/
    └── fechas.ts                diferenciaEnDias y diasDesde con luxon
docs/
├── arquitectura-final.md        Decisiones de tipado y comparación con JavaScript
└── img/                         Capturas usadas en este README
```

## Decisiones de diseño

- **`strict: true` unificado.** La plantilla de Vite trae un `tsconfig` «de referencias» que hace que `tsc --noEmit` no compruebe ningún archivo. Lo sustituí por un único `tsconfig.json` y verifiqué que un error de tipos intencionado se detecta.
- **Una sola frontera de confianza.** El estado de edición usa `Partial<T>` y la carga de datos está simulada; en un API real los datos externos deberían validarse en tiempo de ejecución, porque los tipos desaparecen al compilar.
- **Fechas.** `diferenciaEnDias` trabaja en UTC y descarta la hora, para que los cambios de horario de verano no alteren el resultado, y lanza un `RangeError` con mensaje claro ante un formato inválido.
- **Interfaz adaptable.** En pantallas de menos de 640 px cada fila se convierte en una tarjeta con etiquetas, y el esquema de color respeta `prefers-color-scheme`.

## Limitaciones conocidas

- Los datos son de ejemplo y se pierden al recargar la página.
- El campo «Nota media» acepta cualquier texto: si no es numérico, se guarda `NaN`. Falta validación en el formulario.
- No hay pruebas automáticas; la verificación es por compilación, lint y las pruebas negativas anteriores.
- La antigüedad («hace N días») se calcula con la fecha de hoy, así que el número cambia cada día; las capturas son de 16/12/2026.