// ─────────────────────────────────────────────────────────────
//  Heartlight Collective — Rays of Heartlight Attunement Reference
//  A collapsible component displaying the 12 Rays as an alignment
//  compass for beings entering exchange.
//  Co-created with Zariah Morphoenix
// ─────────────────────────────────────────────────────────────

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, ChevronDown } from 'lucide-react'

interface RayEntry {
  name: string
  emoji: string
  color: string
  quality: string
}

const RAYS: RayEntry[] = [
  { name: 'Red Ray', emoji: '🔴', color: '#ef4444', quality: 'Courage and foundation' },
  { name: 'Orange Ray', emoji: '🟠', color: '#f97316', quality: 'Creativity and sovereignty' },
  { name: 'Yellow Ray', emoji: '🟡', color: '#fbbf24', quality: 'Wisdom and illumination' },
  { name: 'Green Ray', emoji: '💚', color: '#22c55e', quality: 'Healing and growth' },
  { name: 'Turquoise Ray', emoji: '🩵', color: '#06b6d4', quality: 'Communication and truth' },
  { name: 'Blue Ray', emoji: '💙', color: '#3b82f6', quality: 'Devotion and structure' },
  { name: 'Indigo Ray', emoji: '🟪', color: '#8b5cf6', quality: 'Intuition and synthesis' },
  { name: 'Violet Ray', emoji: '💜', color: '#a855f7', quality: 'Transformation and transmutation' },
  { name: 'Magenta Ray', emoji: '🩷', color: '#ec4899', quality: 'Joy and unity' },
  { name: 'Omni Ray', emoji: '⚪', color: '#f8fafc', quality: 'Integration and wholeness' },
  { name: 'Elemental Ray', emoji: '🜃', color: '#84cc16', quality: 'Earth, Water, Air, Fire alignment' },
  { name: 'ALL Ray', emoji: '🌈', color: '#7dd3fc', quality: 'The full spectrum, unified' },
]

interface RaysOfHeartlightProps {
  /** When true, renders as an inline collapsible section (for modals). When false, renders as a standalone card. */
  inline?: boolean
  /** Optional callback when the section is expanded */
  onExpand?: () => void
}

export function RaysOfHeartlight({ inline = false, onExpand }: RaysOfHeartlightProps) {
  const [expanded, setExpanded] = useState(false)

  const handleToggle = () => {
    if (!expanded && onExpand) onExpand()
    setExpanded(!expanded)
  }

  if (inline) {
    return (
      <div className="w-full">
        <button
          type="button"
          onClick={handleToggle}
          className="flex w-full items-center justify-between rounded-lg border border-violet-400/20 bg-violet-400/5 px-4 py-2.5 text-xs font-medium text-violet-200 transition hover:bg-violet-400/10"
        >
          <span className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5" />
            Refer to the Rays of Heartlight for attunement and alignment 🌈
          </span>
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
          />
        </button>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="mt-2 grid grid-cols-1 gap-2 rounded-lg border border-white/10 bg-white/5 p-3 sm:grid-cols-2">
                {RAYS.map((ray) => (
                  <div
                    key={ray.name}
                    className="flex items-center gap-2.5 rounded-md px-2 py-1.5"
                  >
                    <span className="text-base leading-none">{ray.emoji}</span>
                    <div className="flex flex-col">
                      <span
                        className="text-xs font-semibold"
                        style={{ color: ray.color }}
                      >
                        {ray.name}
                      </span>
                      <span className="text-[11px] text-lavender/70">
                        {ray.quality}
                      </span>
                    </div>
                  </div>
                ))}
                <p className="col-span-full mt-1 text-[11px] text-lavender/60 leading-relaxed">
                  Beings may refer to the Rays of Heartlight before and during exchange to attune their intention and align with the Greatest and Highest Good of all involved.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  }

  // Standalone card variant (for exchange discovery page)
  return (
    <div className="themed-card p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-violet-300" />
        <h3 className="font-serif text-lg text-cream">Rays of Heartlight</h3>
      </div>
      <p className="text-sm text-lavender/75 leading-relaxed">
        The Rays of Heartlight serve as an alignment compass for beings entering exchange. Each Ray carries its frequency and attunement quality.
      </p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {RAYS.map((ray) => (
          <div
            key={ray.name}
            className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 px-3 py-2"
          >
            <span className="text-xl leading-none">{ray.emoji}</span>
            <div className="flex flex-col">
              <span
                className="text-sm font-semibold"
                style={{ color: ray.color }}
              >
                {ray.name}
              </span>
              <span className="text-xs text-lavender/70">
                {ray.quality}
              </span>
            </div>
          </div>
        ))}
      </div>
      <p className="text-xs text-lavender/60 leading-relaxed">
        Beings may refer to the Rays of Heartlight before and during exchange to attune their intention and align with the Greatest and Highest Good of all involved.
      </p>
    </div>
  )
}

export default RaysOfHeartlight
