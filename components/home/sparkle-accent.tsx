"use client"

import { ArrowRight } from "lucide-react"

export function FourPointStar({ className = "h-3.5 w-3.5 text-primary" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
    </svg>
  )
}

export function SectionEyebrow({
  label,
  dark = false,
}: {
  label: string
  dark?: boolean
}) {
  return (
    <div className="inline-flex items-center gap-2 mb-3">
      <span className="inline-flex items-center" aria-hidden="true">
        <span className={`h-2.5 w-2.5 rounded-full ${dark ? "bg-white/90" : "bg-foreground"}`} />
        <span className="h-2.5 w-2.5 -ml-1 rounded-full bg-primary" />
      </span>
      <span
        className={`text-xs sm:text-sm font-medium tracking-wide ${
          dark ? "text-slate-300" : "text-muted-foreground"
        }`}
      >
        {label}
      </span>
    </div>
  )
}

export function ConnectStampBadge({
  href = "#contact",
  text = "SAY HELLO • CHITWAN, NEPAL • ",
}: {
  href?: string
  text?: string
}) {
  return (
    <a
      href={href}
      aria-label="Get in touch with Om Prakash Paudel"
      className="group relative inline-flex h-24 w-24 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <svg
        viewBox="0 0 120 120"
        className="absolute inset-0 h-full w-full text-[#0a1626] dark:text-[#07111d] transition-transform duration-500 group-hover:rotate-12"
        aria-hidden="true"
      >
        <path
          fill="currentColor"
          stroke="var(--primary)"
          strokeOpacity="0.35"
          strokeWidth="1.2"
          d="M60 4 L66.5 9.2 L74.8 7.5 L79.2 14.7 L87.7 15.6 L89.5 23.8 L97.3 27.3 L96.4 35.7 L102.7 41.4 L99.3 49.2 L103.5 56.5 L97.8 62.9 L99.5 71.1 L92.3 75.5 L91.4 84 L83.2 85.8 L79.7 93.6 L71.3 92.7 L65.6 99 L57.8 95.6 L50.5 99.8 L44.1 94.1 L35.9 95.8 L31.5 88.6 L23 87.7 L21.2 79.5 L13.4 76 L14.3 67.6 L8 61.9 L11.4 54.1 L7.2 46.8 L12.9 40.4 L11.2 32.2 L18.4 27.8 L19.3 19.3 L27.5 17.5 L31 9.7 L39.4 10.6 L45.1 4.3 L52.9 7.7 Z"
          transform="translate(4.5, 4.5) scale(1.02)"
        />
        <defs>
          <path
            id="stamp-text-ring"
            d="M 60, 60 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
          />
        </defs>
        <text fill="#e2e8f0" fontSize="8.8" fontWeight="600" letterSpacing="2.4">
          <textPath href="#stamp-text-ring" startOffset="0%">
            {text}
          </textPath>
        </text>
      </svg>

      <span className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-200 group-hover:translate-x-0.5">
        <ArrowRight className="h-4 w-4 stroke-[2.2]" />
      </span>
    </a>
  )
}
