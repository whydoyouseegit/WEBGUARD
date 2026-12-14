"use client"
import { useLang } from "../ui/lang"
import type { Rating, Report } from "@/lib/scoring/model"
import { issue, risks } from "@/lib/scoring/model"
import { categories } from "@/lib/scoring"
import { labels } from "@/locales/labels"
import {
  BarChart,
  Bar,
  Rectangle,
  Tooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Cell,
  PieChart,
  Pie,
  Legend,
} from "recharts"
const colors = ["#ff7799", "#f99988", "#e9bc83", "#a79bec", "#a4bada"]
const tooltip = {
  background: "#191921",
  border: "1px solid #44404e",
  borderRadius: 12,
  fontSize: 13,
  color: "white",
}
export function Ring({ rating: r }: { rating: Rating }) {
  const { t } = useLang()
  return (
    <div className="score-ring">
      <svg viewBox="0 0 160 160" aria-hidden>
        <circle r="69" cx="80" cy="80" stroke="#31303c" />
        <circle
          r="69"
          cx="80"
          cy="80"
          stroke="var(--a)"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={String(r.score ?? 0) + " 100"}
        />
      </svg>
      <b>{r.score ?? "–"}</b>
      <span>{r.grade ?? t("Предварительно", "Provisional")}</span>
    </div>
  )
}
export function Bars({ rating, before }: { rating: Rating; before?: Rating }) {
  const { l, t } = useLang()
  const data = categories.map((key) => ({
    name: key === "dns" ? "DNS + Email" : key === "headers" ? "HTTP" : labels[key][l],
    old: before?.categories[key],
    current: rating.categories[key],
  }))
  return (
    <div style={{ height: 242, minWidth: 0 }}>
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <BarChart layout="vertical" data={data} margin={{ right: 26 }}>
          <XAxis type="number" domain={[0, 100]} hide />
          <YAxis
            type="category"
            dataKey="name"
            width={104}
            tick={{ fontSize: 12, fill: "#c9c7d4" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip cursor={{ fill: "#ffffff06", stroke: "none" }} contentStyle={tooltip} />
          {before && <Legend />}
          {before && <Bar dataKey="old" name={t("До", "Before")} fill="#86819b" barSize={9} radius={4} />}
          {/* An explicit shape keeps zero-width bars in the label list without inflating their values. */}
          <Bar
            dataKey="current"
            name={before ? t("После", "After") : t("Балл", "Score")}
            fill="#bdadff"
            shape={<Rectangle radius={4} />}
            barSize={11}
            label={{ position: "right", fontSize: 11, fill: "#ebe9ff" }}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
export function Risks({ report }: { report: Report }) {
  const { t, l } = useLang()
  const rows = risks
    .map((k, i) => ({
      name: labels[k][l],
      value: report.checks.filter((r) => issue(r) && r.risk === k).length,
      color: colors[i],
    }))
    .filter((row) => row.value)
  return rows.length ? (
    <div style={{ height: 242, minWidth: 0 }}>
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <PieChart>
          <Pie dataKey="value" data={rows} innerRadius={56} outerRadius={80} paddingAngle={3} stroke="none">
            {rows.map((r) => (
              <Cell key={r.name} fill={r.color} />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltip} itemStyle={{ color: "white" }} />
          <Legend iconSize={9} formatter={(v) => v + " · " + rows.find((r) => r.name === v)?.value} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  ) : (
    <p>{t("Замечаний нет", "No findings")}</p>
  )
}
