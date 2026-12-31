'use client'

import { Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Card } from '@/lib/game'

interface GameCardProps {
  card: Card
  index: number
  isShaking: boolean
  isPopping: boolean
  onSelect: (id: number) => void
}

export function GameCard({ card, index, isShaking, isPopping, onSelect }: GameCardProps) {
  const revealed = card.isFlipped || card.isMatched
  const label = card.isMatched
    ? `Matched pair, ${card.emoji}`
    : revealed
      ? `Face up, ${card.emoji}`
      : 'Face-down card'

  return (
    <div className="animate-deal aspect-square" style={{ animationDelay: `${index * 26}ms` }}>
      <button
        type="button"
        onClick={() => onSelect(card.id)}
        aria-label={label}
        aria-disabled={revealed || card.isMatched}
        className={cn(
          'perspective-1000 group relative block h-full w-full cursor-pointer rounded-2xl outline-none',
          'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          card.isMatched && 'cursor-default',
          isShaking && 'animate-shake',
          isPopping && 'animate-match-pop',
        )}
      >
        <div
          className={cn(
            'card-flip relative h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.2,0.9,0.2,1)] [transform-style:preserve-3d]',
            revealed && 'rotate-y-180',
          )}
        >
          {/* Card back */}
          <div
            className={cn(
              'absolute inset-0 flex items-center justify-center rounded-2xl border border-border',
              'bg-linear-to-br from-card-back-from to-card-back-to',
              'shadow-[0_12px_28px_-14px_oklch(0_0_0/0.95)] [backface-visibility:hidden]',
              'transition-[transform,border-color,box-shadow] duration-200 ease-out',
              'group-hover:-translate-y-0.5 group-hover:border-primary/45',
              'group-hover:shadow-[0_16px_30px_-14px_oklch(0.82_0.15_78/0.45)] group-active:scale-95',
            )}
          >
            <span aria-hidden className="absolute inset-2 rounded-xl border border-primary/15" />
            <Sparkles
              aria-hidden
              className="size-5 text-primary/45 transition-colors duration-200 group-hover:text-primary/85 sm:size-6"
            />
          </div>

          {/* Card front */}
          <div
            className={cn(
              'absolute inset-0 flex items-center justify-center rounded-2xl border',
              '[backface-visibility:hidden] [transform:rotateY(180deg)]',
              'transition-[background-color,border-color,box-shadow,opacity] duration-300',
              card.isMatched
                ? 'border-success/55 bg-success/12 shadow-[0_0_26px_-4px_oklch(0.83_0.14_165/0.5)]'
                : isShaking
                  ? 'border-muted-foreground/25 bg-card opacity-50'
                  : 'border-primary/25 bg-card',
            )}
          >
            <span
              aria-hidden
              className={cn(
                'text-3xl transition-transform duration-300 sm:text-4xl',
                card.isMatched && 'scale-110',
              )}
            >
              {card.emoji}
            </span>
          </div>
        </div>
      </button>
    </div>
  )
}
