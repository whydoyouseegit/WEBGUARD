"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState, useRef, useEffect } from "react"
import { Activity, BookOpenText, House, Info, Menu, ScanLine, Sparkles, X } from "lucide-react"
import { useLang } from "../ui/lang"

export const navIcons = [House, Sparkles, BookOpenText, Activity, Info, ScanLine]
export function Logo() {
  return (
    <Link className="brand" href="/">
      <svg width="37" height="40" viewBox="0 0 42 46" fill="currentColor" aria-hidden>
        <path d="M21 0 41 8 39 15 21 8 3 15 1 8Z" />
        <path d="M3 19 10 16 15 28 21 13 27 28 32 16 39 19 33 33 26 39 21 28 16 39 9 33Z" />
        <path d="m17 41 4-6 4 6-4 4Z" />
      </svg>
      WEBGUARD
    </Link>
  )
}

function Flag({ russian }: { russian: boolean }) {
  // The stripes follow the same curved top edge at each offset.
  return (
    <svg viewBox="0 0 24 20" width="21" height="18" aria-hidden>
      <path d="M2 3 Q7 5 12 3 T22 3V17Q17 15 12 17 T2 17Z" fill="#fff" />
      {russian ? (
        <>
          <path d="M2 8 Q7 10 12 8 T22 8V13Q17 11 12 13 T2 13Z" fill="#4579cd" />
          <path d="M2 13 Q7 15 12 13 T22 13V17Q17 15 12 17 T2 17Z" fill="#da4350" />
        </>
      ) : (
        <>
          <path d="M2 3 Q7 5 12 3 T22 3V17Q17 15 12 17 T2 17Z" fill="#3255a0" />
          <path d="m2 4 20 12m0-12L2 16" stroke="white" strokeWidth="2" />
          <path d="M12 3v14M2 10 Q7 12 12 10 T22 10" stroke="white" strokeWidth="5" />
          <path d="M12 3v14M2 10 Q7 12 12 10 T22 10" stroke="#dc3450" strokeWidth="2.6" />
        </>
      )}
    </svg>
  )
}

export function Header({ links, toggle }: { links: string[][]; toggle: () => void }) {
  const { t, l } = useLang()
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const [shaded, setShaded] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const start = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setShaded(!entry.isIntersecting))
    observer.observe(start.current!)
    const desktop = window.matchMedia("(min-width: 1536px)")
    const close = () => setOpen(false)
    desktop.addEventListener("change", close)
    return () => {
      observer.disconnect()
      desktop.removeEventListener("change", close)
    }
  }, [])
  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    if (!open) return
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    const content = document.querySelectorAll<HTMLElement>("body > main,body > footer")
    content.forEach((el) => {
      el.inert = true
    })
    window.addEventListener("keydown", escape)
    return () => {
      content.forEach((el) => {
        el.inert = false
      })
      window.removeEventListener("keydown", escape)
    }
  }, [open])
  return (
    <>
      <div className="top-marker" ref={start} aria-hidden />
      <header className={shaded ? "shaded" : undefined} data-menu={open}>
        <div className="wrap top">
          <div
            className="identity"
            onClick={(event) => {
              if ((event.target as Element).closest("a")) setOpen(false)
            }}
          >
            <Logo />
            <button
              type="button"
              aria-label={t("Switch to English", "Перейти на русский")}
              className="lang"
              onClick={toggle}
            >
              <Flag russian={l === "ru"} />
            </button>
          </div>
          <button
            ref={trigger}
            aria-controls="main-nav"
            aria-expanded={open}
            aria-label={t("Меню", "Menu")}
            className="burger"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={19} /> : <Menu size={20} />}
          </button>
          <div className="nav-layer">
            <div className="nav-shade" aria-hidden onClick={() => setOpen(false)} />
            <nav id="main-nav" aria-label={t("Навигация", "Navigation")}>
              {[...links, ["/scan", t("Начать анализ", "Start scan")]].map(([url, title], index) => {
                const Icon = navIcons[index]
                return (
                  <Link
                    key={url}
                    href={url}
                    onClick={() => setOpen(false)}
                    aria-current={path === url ? "page" : undefined}
                    style={{ animationDelay: index * 45 + "ms" }}
                  >
                    <Icon size={19} aria-hidden />
                    {title}
                    <span className="spark" aria-hidden />
                  </Link>
                )
              })}
            </nav>
          </div>
        </div>
      </header>
    </>
  )
}
