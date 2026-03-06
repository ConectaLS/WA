import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toZonedTime } from "date-fns-tz";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatSP = (date: Date | string | number, formatStr: string) => {
  const d = new Date(date);
  const spDate = toZonedTime(d, "America/Sao_Paulo");
  return format(spDate, formatStr, { locale: ptBR });
};
