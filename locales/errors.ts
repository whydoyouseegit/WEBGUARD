import { bi } from "./lang"
export const messages = {
  input: bi(
    "Проверьте данные. Введите только публичное имя сайта без пути, например example.com.",
    "Check the input. Enter a public site name without a path, such as example.com.",
  ),
  denied: bi(
    "Запрос отклонён. Откройте приложение по его основному адресу.",
    "Request denied. Use the primary application URL.",
  ),
  proof: bi("Подтвердите владение доменом в этом браузере.", "Verify the domain in this browser."),
  missing: bi(
    "Запись недоступна в этой сессии или уже удалена.",
    "Record unavailable in this session or already removed.",
  ),
  expired: bi("Подтверждение истекло. Запросите новое.", "Challenge expired. Request a new one."),
  waiting: bi(
    "Токен пока не найден. Проверьте размещение и повторите попытку.",
    "Token not found yet. Check placement and try again.",
  ),
  busy: bi(
    "Проверка уже запущена или исчерпан лимит. Повторите позже.",
    "A scan is running or a limit was reached. Try later.",
  ),
  state: bi(
    "Действие недоступно для текущего статуса проверки.",
    "Action unavailable for the current scan state.",
  ),
  domain: bi("Выберите две разные проверки одного домена.", "Choose two different scans of the same domain."),
  disabled: bi(
    "Лабораторные запуски доступны на локальном стенде. Откройте готовый демоотчёт.",
    "Lab runs require the local environment. Open the saved demo report.",
  ),
  service: bi(
    "Сервис временно недоступен. Повторите попытку позже.",
    "Service unavailable. Try again later.",
  ),
  timeout: bi("Время проверки истекло.", "Scan timed out."),
  network: bi(
    "Соединение прервано. Проверьте сеть и повторите попытку.",
    "Connection interrupted. Check your network and try again.",
  ),
}
export type Code = keyof typeof messages
export class Fault extends Error {
  constructor(
    public code: Code,
    public status: number,
  ) {
    super(code)
  }
}
