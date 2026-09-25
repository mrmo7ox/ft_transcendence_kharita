import { Toaster } from "sonner"
import { getLocale } from "next-intl/server"

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale()
  const dir = locale === "ar" ? "rtl" : "ltr"

  return (
    <>
      {children}
      <Toaster
        position={dir === "rtl" ? "top-left" : "top-right"}
        dir={dir}
        toastOptions={{
          unstyled: true,
          classNames: {
            toast: "flex items-center gap-2 p-4",
            error:
              "border-2 border-black shadow-[4px_4px_0px_0px_#000] rounded-none font-bold bg-[#82191B] text-white",
          },
        }}
      />
    </>
  )
}