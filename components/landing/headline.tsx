"use client"
import { useEffect, useState } from "react"
import { useLang } from "../ui/lang"
import { Wave } from "./wave"

export function Headline() {
  const { l } = useLang()
  const words = l === "ru" ? ["Безопасность", "Защита", "Проверка"] : ["Security", "Protection", "Safety"]
  const [index, show] = useState(0)
  const [leaving, leave] = useState(false)
  const [paused, pause] = useState(false)
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)")
    const reset = () => {
      show(0)
      leave(false)
    }
    reduce.addEventListener("change", reset)
    const timer = setInterval(
      () => {
        if (reduce.matches || paused || document.hidden) return
        if (leaving) show((n) => (n + 1) % 3)
        leave(!leaving)
      },
      leaving ? 530 : 3400,
    )
    return () => {
      clearInterval(timer)
      reduce.removeEventListener("change", reset)
    }
  }, [leaving, paused])
  return (
    <span
      className="display"
      onMouseEnter={() => {
        leave(false)
        pause(true)
      }}
      onMouseLeave={() => pause(false)}
    >
      <span className="sr-only">{words[0]} </span>
      <i aria-hidden key={index} className={l + index + (leaving ? " leaving" : "")}>
        {Array.from(words[index]).map((letter, i) => (
          <span key={i} style={{ animationDelay: i * 38 + "ms" }}>
            {letter}
          </span>
        ))}
      </i>
      <Wave />
    </span>
  )
}
