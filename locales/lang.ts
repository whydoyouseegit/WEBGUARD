export type Lang = "ru" | "en"
export type Text = Record<Lang, string>
export const bi = (ru: string, en: string): Text => ({ ru, en })
export const fmtTime = (ms: number, l: Lang) =>
  new Intl.NumberFormat(l, { maximumFractionDigits: 2 }).format(ms / 1000) + (l === "ru" ? " с" : " s")
export const fmtDate = (date: string, l: Lang) =>
  new Date(date).toLocaleString(l, { dateStyle: "medium", timeStyle: "medium" })
