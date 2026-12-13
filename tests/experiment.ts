import { run } from "../workers/run"
import { labHost } from "../workers/lab"
import { writeFileSync, mkdirSync } from "node:fs"
import { issue, type Report } from "../lib/scoring/model"
import { ids } from "../config/scoring"

const reference = {
  minimal: [
    "upgrade",
    "csp",
    "hsts",
    "frame",
    "mime",
    "server",
    "secure",
    "sameSite",
    "httpOnly",
    "spf",
    "dmarc",
    "mixed",
    "forms",
    "metadata",
  ],
  partial: ["csp", "hsts", "httpOnly", "server", "spf", "dmarc"],
  extended: [] as string[],
}
async function experiment() {
  const results: Report[] = []
  const rows: string[] = []
  const samples = []
  for (const profile of ["minimal", "partial", "extended"] as const) {
    for (let trial = 1; trial <= 3; trial++) {
      const report = await run(
        {
          domain: labHost,
          profile,
          id: crypto.randomUUID(),
          created: new Date().toISOString(),
          options: { mail: "auto", purpose: "public" },
        },
        AbortSignal.timeout(15000),
      )
      const actual = report.checks.filter(issue).map((c) => c.id)
      const expected = reference[profile]
      const tp = actual.filter((x) => expected.includes(x)).length
      const fp = actual.filter((x) => !expected.includes(x))
      const fn = expected.filter((x) => !actual.some((id) => id === x))
      rows.push(
        [
          profile,
          trial,
          report.duration,
          report.checks.length,
          report.rating.known,
          report.rating.coverage,
          tp,
          fp.length,
          fn.length,
          report.rating.score,
        ].join(" | "),
      )
      console.log(rows.at(-1), { fp, fn })
      samples.push({
        profile,
        trial,
        created: report.created,
        duration: report.duration,
        rating: report.rating,
        actual,
        fp,
        fn,
      })
      if (trial === 1) results.push(report)
    }
  }
  mkdirSync("docs", { recursive: true })
  writeFileSync("docs/measurements.json", JSON.stringify({ reference, samples }, null, 2))
  writeFileSync(
    "docs/experiments.md",
    [
      "# Локальный эксперимент",
      results[0].created +
        " · Node " +
        process.version +
        " · " +
        process.platform +
        " · WEBGUARD " +
        results[0].rating.version,
      "Три последовательных запуска каждого профиля на одном узле lab.webguard.test. Время в миллисекундах включает создание сертификата, локальные HTTP, HTTPS и ответы DNS из тестового набора. Запись в БД исключена. В колонке N приведено число результатов, K учитывает определённые взвешенные проверки. Полнота указана в процентах.",
      "| Профиль | № | мс | N | K | Полнота | TP | FP | FN | Балл |\n|---|---|---|---|---|---|---|---|---|---|\n" +
        rows.map((x) => "| " + x + " |").join("\n"),
      "Изменение от минимального к расширенному профилю составило " +
        (results[2].rating.score! - results[0].rating.score!) +
        " балл. Проверки с предупреждениями входят в перечень замечаний. Эталон задан вручную по кодам правил до запуска в tests/experiment.ts. Состав и расхождения сохранены в measurements.json. Число правил в наборе равно " +
        ids.length +
        ". Испытание на трёх связанных профилях не измеряет точность на произвольных сайтах. Ключи и время создаются заново. DNSSEC в стенде не подтверждается.",
    ].join("\n\n"),
  )
  writeFileSync("config/demo.json", JSON.stringify(results[1]))
}
experiment().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
