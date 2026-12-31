'use client'

import { Trophy } from 'lucide-react'
import { cn } from '@/lib/utils'

interface LeaderboardProps {
  scores: number[]
  onClear: () => void
}

export function Leaderboard({ scores, onClear }: LeaderboardProps) {
  return (
    <section className="w-full rounded-2xl border border-border bg-card/70 p-3">
      <div className="mb-2 flex items-center justify-between gap-2 px-1">
        <h2 className="flex items-center gap-2 text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
          <Trophy className="size-3.5 text-primary" aria-hidden />
          Top 5 moves
        </h2>
        {scores.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="rounded-md px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors duration-200 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            Clear
          </button>
        )}
      </div>
      <ol className="grid grid-cols-5 gap-2">
        {[0, 1, 2, 3, 4].map((index) => {
          const score = scores[index]
          const isBest = index === 0 && score !== undefined
          return (
            <li
              key={index}
              className={cn(
                'flex flex-col items-center rounded-xl border px-1 py-2 transition-colors duration-300',
                isBest
                  ? 'border-primary/50 bg-primary/10 text-primary'
                  : score !== undefined
                    ? 'border-border bg-secondary/60 text-foreground'
                    : 'border-dashed border-border/70 text-muted-foreground/60',
              )}
            >
              <span className="text-[10px] tracking-widest opacity-70 uppercase">#{index + 1}</span>
              <span className="text-base font-semibold tabular-nums">{score ?? '—'}</span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
