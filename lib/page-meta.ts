import { cookies } from "next/headers"
export async function pageMeta(ru: string, en: string, privatePage: boolean) {
  return {
    title: (await cookies()).get("wg_lang")?.value === "en" ? en : ru,
    robots: { index: !privatePage, follow: !privatePage },
  }
}
