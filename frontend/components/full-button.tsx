import Link from 'next/link'

type FullButtonProps = {
  text: string
  backgroundColor: string
  href: string
}

export default function FullButton({ text, backgroundColor, href }: FullButtonProps) {
    return (
        <Link
            href={href}
            style={{ backgroundColor }}
            className="border-2 border-(--color-text) px-3 sm:px-6 py-2 text-sm font-semibold shadow-[4px_4px_0_0_var(--color-text)] transition-all duration-100 hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_0_var(--color-text)] active:translate-x-1 active:translate-y-1 active:shadow-none"
        >
            {text}
        </Link>
    )
}