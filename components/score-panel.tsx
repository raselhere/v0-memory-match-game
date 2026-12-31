'use client'

import { Trophy, Volume2, VolumeX, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ScorePanelProps {
  moves: number
  best: number | null
  muted: boolean
  onToggleSound: () => void
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: number | string
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-card/70 px-4 py-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
          {label}
        </span>
        <span key={value} className="animate-stat-bump text-xl font-semibold tabular-nums">
          {value}
        </span>
      </span>
    </div>
  )
}

export function ScorePanel({ moves, best, muted, onToggleSound }: ScorePanelProps) {
  return (
    <div className="grid w-full grid-cols-[1fr_1fr_auto] gap-2 sm:gap-3">
      <Stat icon={<Zap className="size-4" aria-hidden />} label="Moves" value={moves} />
      <Stat icon={<Trophy className="size-4" aria-hidden />} label="Best" value={best ?? '—'} />
      <button
        type="button"
        onClick={onToggleSound}
        aria-pressed={!muted}
        aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
        title={muted ? 'Unmute sound effects' : 'Mute sound effects'}
        className={cn(
          'flex w-14 items-center justify-center rounded-2xl border border-border bg-card/70 outline-none',
          'transition-colors duration-200 hover:border-primary/45 hover:text-primary',
          'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95',
          muted ? 'text-muted-foreground' : 'text-primary',
        )}
      >
        {muted ? (
          <VolumeX className="size-5" aria-hidden />
        ) : (
          <Volume2 className="size-5" aria-hidden />
        )}
      </button>
    </div>
  )
}
