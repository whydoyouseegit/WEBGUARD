"use client"
import { useContext, createContext } from "react"
import type { Lang } from "@/locales/lang"
export const Language = createContext<Lang>("ru")
export function useLang() {
  const l = useContext(Language)
  return { l, t: (ru: string, en: string) => (l === "ru" ? ru : en) }
}
