// FormData 파싱 유틸

export function str(v: FormDataEntryValue | null): string {
  return typeof v === "string" ? v.trim() : "";
}

export function nullable(v: FormDataEntryValue | null): string | null {
  const s = str(v);
  return s === "" ? null : s;
}

export function num(v: FormDataEntryValue | null, def = 0): number {
  const n = Number(str(v));
  return Number.isFinite(n) ? n : def;
}

export function bool(v: FormDataEntryValue | null): boolean {
  return v === "on" || v === "true";
}
