import { bi } from "./lang"
export const labels = {
  ssl: bi("SSL/TLS", "SSL/TLS"),
  headers: bi("HTTP-заголовки", "HTTP Headers"),
  cookies: bi("Cookies", "Cookies"),
  dns: bi("DNS", "DNS"),
  email: bi("Почта", "Email"),
  content: bi("Содержимое", "Content"),
  technologies: bi("Технологии", "Technologies"),
  general: bi("Конфигурация", "Configuration"),
  passed: bi("Пройдена", "Passed"),
  partial: bi("Частично", "Partial"),
  failed: bi("Недостаток", "Failed"),
  warning: bi("Предупреждение", "Warning"),
  na: bi("Неприменимо", "Not applicable"),
  unknown: bi("Нет данных", "Unknown"),
  high: bi("Высокий", "High"),
  medium: bi("Средний", "Medium"),
  low: bi("Низкий", "Low"),
  critical: bi("Критический", "Critical"),
  informational: bi("Информационный", "Informational"),
  completed: bi("Завершено", "Completed"),
  running: bi("Выполняется", "Running"),
  cancelled: bi("Отменено", "Cancelled"),
  pending: bi("Ожидает", "Pending"),
  minimal: bi("Минимальная защита", "Minimal protection"),
  extended: bi("Расширенная защита", "Extended protection"),
  overview: bi("Обзор", "Overview"),
  recommendations: bi("Рекомендации", "Recommendations"),
}
export const profiles = {
  minimal: labels.minimal,
  partial: bi("Частичная защита", "Partial protection"),
  extended: labels.extended,
}
export const stateNames = { ...labels, failed: bi("Ошибка", "Error") }
export const disclaimer = bi(
  "Рейтинг отражает наблюдаемые настройки сайта. Он не является сертификатом безопасности и не гарантирует отсутствия уязвимостей.",
  "The score reflects observed settings. It is not a security certificate or a guarantee of no vulnerabilities.",
)
