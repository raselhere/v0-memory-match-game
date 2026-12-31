'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { GameCard } from '@/components/game-card'
import { Leaderboard } from '@/components/leaderboard'
import { ScorePanel } from '@/components/score-panel'
import { WinModal } from '@/components/win-modal'
import { useSound } from '@/hooks/use-sound'
import { createDeck, PAIR_COUNT, type Card } from '@/lib/game'

const SCORES_KEY = 'memoryMatchTopScores'

export default function MemoryGame() {
  const [cards, setCards] = useState<Card[]>([])
  const [flippedIds, setFlippedIds] = useState<number[]>([])
  const [moves, setMoves] = useState(0)
  const [topScores, setTopScores] = useState<number[]>([])
  const [shakingIds, setShakingIds] = useState<number[]>([])
  const [poppingIds, setPoppingIds] = useState<number[]>([])
  const [gameWon, setGameWon] = useState(false)
  const [isNewBest, setIsNewBest] = useState(false)
  const [round, setRound] = useState(0)

  const { muted, toggleMuted, play } = useSound()

  const timersRef = useRef<number[]>([])
  const topScoresRef = useRef<number[]>([])
  const scoredRef = useRef(false)

  const later = useCallback((fn: () => void, ms: number) => {
    timersRef.current.push(window.setTimeout(fn, ms))
  }, [])

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }, [])

  useEffect(() => clearTimers, [clearTimers])

  // Load the saved leaderboard and lay out the first board
  useEffect(() => {
    const saved = localStorage.getItem(SCORES_KEY)
    if (saved) {
      try {
        const parsed: number[] = JSON.parse(saved)
        if (Array.isArray(parsed)) {
          topScoresRef.current = parsed
          setTopScores(parsed)
        }
      } catch {
        localStorage.removeItem(SCORES_KEY)
      }
    }
    setCards(createDeck())
  }, [])

  // Resolve a flipped pair once two cards are face up
  useEffect(() => {
    if (flippedIds.length !== 2) return

    const [first, second] = flippedIds
    const firstCard = cards.find((card) => card.id === first)
    const secondCard = cards.find((card) => card.id === second)
    const isMatch = Boolean(firstCard && secondCard && firstCard.emoji === secondCard.emoji)

    if (isMatch) {
      play('match')
      later(() => {
        setCards((prev) =>
          prev.map((card) =>
            card.id === first || card.id === second ? { ...card, isMatched: true } : card,
          ),
        )
        setPoppingIds([first, second])
        setFlippedIds([])
        later(() => setPoppingIds([]), 440)
      }, 480)
    } else {
      play('mismatch')
      later(() => {
        setShakingIds([first, second])
        later(() => {
          setCards((prev) =>
            prev.map((card) =>
              card.id === first || card.id === second ? { ...card, isFlipped: false } : card,
            ),
          )
          setFlippedIds([])
          setShakingIds([])
        }, 440)
      }, 560)
    }
  }, [flippedIds, cards, play, later])

  // Win detection, score keeping and celebration
  useEffect(() => {
    if (cards.length === 0 || !cards.every((card) => card.isMatched)) return
    if (scoredRef.current) return
    scoredRef.current = true

    const previousBest = topScoresRef.current[0]
    const nextScores = [...topScoresRef.current, moves].sort((a, b) => a - b).slice(0, 5)
    topScoresRef.current = nextScores
    setTopScores(nextScores)
    setIsNewBest(previousBest === undefined || moves < previousBest)
    localStorage.setItem(SCORES_KEY, JSON.stringify(nextScores))

    later(() => {
      setGameWon(true)
      play('win')
    }, 520)
  }, [cards, moves, play, later])

  const handleSelect = useCallback(
    (id: number) => {
      if (flippedIds.length >= 2) return

      const card = cards.find((c) => c.id === id)
      if (!card || card.isFlipped || card.isMatched) return

      play('flip')
      setCards((prev) => prev.map((c) => (c.id === id ? { ...c, isFlipped: true } : c)))

      const nextFlipped = [...flippedIds, id]
      setFlippedIds(nextFlipped)
      if (nextFlipped.length === 2) setMoves((prev) => prev + 1)
    },
    [cards, flippedIds, play],
  )

  const startNewRound = useCallback(() => {
    clearTimers()
    scoredRef.current = false
    setCards(createDeck())
    setFlippedIds([])
    setMoves(0)
    setShakingIds([])
    setPoppingIds([])
    setGameWon(false)
    setIsNewBest(false)
    setRound((prev) => prev + 1)
  }, [clearTimers])

  const handleNewGame = useCallback(() => {
    play('click')
    startNewRound()
  }, [play, startNewRound])

  const handlePlayAgain = useCallback(() => {
    play('click')
    startNewRound()
  }, [play, startNewRound])

  const handleClearScores = useCallback(() => {
    play('click')
    topScoresRef.current = []
    setTopScores([])
    localStorage.removeItem(SCORES_KEY)
  }, [play])

  return (
    <main className="game-surface flex min-h-svh flex-col items-center px-4 py-6">
      <div className="my-auto flex w-full max-w-[420px] flex-col items-center gap-4">
        <header className="text-center">
          <p className="mb-1.5 text-[11px] font-medium tracking-[0.32em] text-primary/80 uppercase">
            {PAIR_COUNT} pairs · {PAIR_COUNT * 2} tiles
          </p>
          <h1 className="font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Memory Match
          </h1>
          <p className="mx-auto mt-2 max-w-xs text-sm text-pretty text-muted-foreground">
            Flip two tiles, find the pair, and clear the board in as few moves as you can.
          </p>
        </header>

        <ScorePanel
          moves={moves}
          best={topScores[0] ?? null}
          muted={muted}
          onToggleSound={toggleMuted}
        />

        <Leaderboard scores={topScores} onClear={handleClearScores} />

        <div key={round} className="grid w-full grid-cols-4 gap-2 sm:gap-2.5">
          {cards.map((card, index) => (
            <GameCard
              key={card.id}
              card={card}
              index={index}
              isShaking={shakingIds.includes(card.id)}
              isPopping={poppingIds.includes(card.id)}
              onSelect={handleSelect}
            />
          ))}
        </div>

        <Button
          type="button"
          variant="secondary"
          size="lg"
          onClick={handleNewGame}
          className="h-11 rounded-2xl border border-border bg-card/60 px-5 text-muted-foreground transition-[transform,color,border-color] hover:border-primary/45 hover:text-foreground active:scale-[0.98]"
        >
          <RotateCcw aria-hidden />
          New game
        </Button>
      </div>

      {gameWon && <WinModal moves={moves} isNewBest={isNewBest} onPlayAgain={handlePlayAgain} />}
    </main>
  )
}
