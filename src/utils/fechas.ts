import { DateTime } from "luxon";

function leerFecha(texto: string): DateTime {
  const fecha = DateTime.fromISO(texto, { zone: "utc" });
  if (!fecha.isValid) {
    throw new RangeError(`Fecha no válida: "${texto}". Formato esperado: AAAA-MM-DD.`);
  }
  return fecha.startOf("day");
}

export function diferenciaEnDias(desde: string, hasta: string): number {
  return Math.round(leerFecha(hasta).diff(leerFecha(desde), "days").days);
}

export function hoyISO(): string {
  return DateTime.now().toISODate();
}

export function diasDesde(fecha: string): number | null {
  try {
    return diferenciaEnDias(fecha, hoyISO());
  } catch (error) {
    if (error instanceof RangeError) {
      return null;
    }
    throw error;
  }
}