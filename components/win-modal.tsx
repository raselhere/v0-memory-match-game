'use client'

import type { CSSProperties } from 'react'
import { RotateCcw, Sparkles, Trophy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface WinModalProps {
  moves: number
  isNewBest: boolean
  onPlayAgain: () => void
}

const SPARKS = Array.from({ length: 18 }, (_, index) => {
  const angle = (Math.PI * 2 * index) / 18 + (index % 2 === 0 ? 0.18 : -0.18)
  const distance = 96 + (index % 4) * 28
  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance - 18,
    rotation: (index % 2 === 0 ? 1 : -1) * (90 + index * 12),
    delay: (index % 5) * 45,
    mint: index % 3 === 1,
  }
})

export function WinModal({ moves, isNewBest, onPlayAgain }: WinModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="animate-scrim-in absolute inset-0 bg-background/80 backdrop-blur-sm" />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="win-title"
        className="animate-modal-in relative w-full max-w-sm rounded-3xl border border-border bg-card p-8 text-center shadow-[0_30px_80px_-20px_oklch(0_0_0/0.9)]"
      >
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          {SPARKS.map((spark, index) => (
            <span
              key={index}
              className={cn(
                'animate-spark absolute top-1/2 left-1/2 size-2 rounded-[2px]',
                spark.mint ? 'bg-success' : 'bg-primary',
              )}
              style={
                {
                  '--spark-x': `${spark.x}px`,
                  '--spark-y': `${spark.y}px`,
                  '--spark-r': `${spark.rotation}deg`,
                  animationDelay: `${spark.delay}ms`,
                } as CSSProperties
              }
            />
          ))}
        </div>

        <span className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl border border-primary/40 bg-primary/10 text-primary">
          <Sparkles className="size-7" aria-hidden />
        </span>

        <h2 id="win-title" className="font-display text-3xl font-semibold tracking-tight">
          Board cleared
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          You found every pair in{' '}
          <span className="font-semibold text-foreground tabular-nums">{moves}</span>{' '}
          {moves === 1 ? 'move' : 'moves'}.
        </p>

        {isNewBest && (
          <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary uppercase">
            <Trophy className="size-3.5" aria-hidden />
            New personal best
          </p>
        )}

        <Button
          type="button"
          onClick={onPlayAgain}
          size="lg"
          autoFocus
          className="mt-6 h-11 w-full rounded-2xl font-semibold shadow-[0_10px_30px_-12px_oklch(0.82_0.15_78/0.8)] transition-transform active:scale-[0.98]"
        >
          <RotateCcw aria-hidden />
          Play again
        </Button>
      </div>
    </div>
  )
}
