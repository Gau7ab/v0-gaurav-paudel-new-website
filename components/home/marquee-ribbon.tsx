"use client"

import { motion } from "framer-motion"
import { FourPointStar } from "./sparkle-accent"

const defaultTickerItems = [
  "Aakar Academy",
  "MBA Scholar",
  "Annapurna Base Camp",
  "Tilicho Lake",
  "Mardi Himal",
  "Team Leadership",
  "Chitwan, Nepal",
  "Himalayan Treks",
]

export function MarqueeRibbon({
  items = defaultTickerItems,
  speedSeconds = 24,
}: {
  items?: string[]
  speedSeconds?: number
}) {
  const safeItems = items.length > 0 ? items : defaultTickerItems
  const track = [...safeItems, ...safeItems]

  return (
    <div
      aria-label="Highlights ticker"
      className="relative z-20 w-full overflow-hidden bg-[#0a1626] dark:bg-[#060f1a] border-y border-primary/70 py-3.5 select-none"
    >
      <motion.div
        key={`${safeItems.join("|")}-${speedSeconds}`}
        className="flex w-max items-center will-change-transform"
        animate={{ x: ["0%", "-50%"] }}
        transition={{
          repeat: Number.POSITIVE_INFINITY,
          repeatType: "loop",
          duration: Math.max(8, Number(speedSeconds) || 24),
          ease: "linear",
        }}
      >
        {[0, 1].map((group) => (
          <div key={group} className="flex shrink-0 items-center">
            {track.map((item, index) => (
              <div key={`${group}-${item}-${index}`} className="flex items-center shrink-0">
                <span className="font-display text-sm font-medium tracking-wide text-white/95 px-6 whitespace-nowrap">
                  {item}
                </span>
                <FourPointStar className="h-3.5 w-3.5 text-primary shrink-0" />
              </div>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  )
}
