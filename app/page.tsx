"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { RotateCcw, Trophy, Zap } from "lucide-react"

// 8 pairs of emojis for the memory game
const EMOJIS = ["🧩", "🚀", "💎", "🌈", "🍎", "🦄", "⚡", "🍀"]

interface Card {
  id: number
  emoji: string
  isFlipped: boolean
  isMatched: boolean
}

// Fisher-Yates shuffle algorithm for randomizing cards
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

// Create initial deck with pairs of emojis
function createDeck(): Card[] {
  const pairs = [...EMOJIS, ...EMOJIS]
  const shuffled = shuffleArray(pairs)
  return shuffled.map((emoji, index) => ({
    id: index,
    emoji,
    isFlipped: false,
    isMatched: false,
  }))
}

export default function MemoryMatch() {
  const [cards, setCards] = useState<Card[]>([])
  const [flippedCards, setFlippedCards] = useState<number[]>([])
  const [moves, setMoves] = useState(0)
  const [topScores, setTopScores] = useState<number[]>([])
  const [isChecking, setIsChecking] = useState(false)
  const [gameWon, setGameWon] = useState(false)
  const [shakeCards, setShakeCards] = useState<number[]>([])
  const [pulseCards, setPulseCards] = useState<number[]>([])

  // Initialize game and load top scores from localStorage
  useEffect(() => {
    setCards(createDeck())
    const saved = localStorage.getItem("memoryMatchTopScores")
    if (saved) {
      setTopScores(JSON.parse(saved))
    }
  }, [])

  // Check for match when two cards are flipped
  useEffect(() => {
    if (flippedCards.length === 2) {
      setIsChecking(true)
      const [first, second] = flippedCards
      const firstCard = cards.find((c) => c.id === first)
      const secondCard = cards.find((c) => c.id === second)

      if (firstCard && secondCard && firstCard.emoji === secondCard.emoji) {
        // Match found - add pulse animation and mark as matched
        setPulseCards([first, second])
        setTimeout(() => {
          setCards((prev) =>
            prev.map((card) =>
              card.id === first || card.id === second
                ? { ...card, isMatched: true }
                : card
            )
          )
          setPulseCards([])
          setFlippedCards([])
          setIsChecking(false)
        }, 600)
      } else {
        // No match - add shake animation and flip back
        setShakeCards([first, second])
        setTimeout(() => {
          setShakeCards([])
          setCards((prev) =>
            prev.map((card) =>
              card.id === first || card.id === second
                ? { ...card, isFlipped: false }
                : card
            )
          )
          setFlippedCards([])
          setIsChecking(false)
        }, 1000)
      }
    }
  }, [flippedCards, cards])

  // Check for win condition
  useEffect(() => {
    if (cards.length > 0 && !gameWon && cards.every((card) => card.isMatched)) {
      setGameWon(true)
      // Update top 5 scores - only keep if it beats an existing score or there's room
      setTopScores((prevScores) => {
        const newScores = [...prevScores, moves].sort((a, b) => a - b).slice(0, 5)
        localStorage.setItem("memoryMatchTopScores", JSON.stringify(newScores))
        return newScores
      })
    }
  }, [cards, moves, gameWon])

  // Handle card click
  const handleCardClick = useCallback(
    (id: number) => {
      // Prevent clicking if already checking, card is flipped, or card is matched
      if (isChecking || flippedCards.length >= 2) return

      const card = cards.find((c) => c.id === id)
      if (!card || card.isFlipped || card.isMatched) return

      // Flip the card
      setCards((prev) =>
        prev.map((c) => (c.id === id ? { ...c, isFlipped: true } : c))
      )

      const newFlipped = [...flippedCards, id]
      setFlippedCards(newFlipped)

      // Increment move counter when second card is flipped
      if (newFlipped.length === 2) {
        setMoves((prev) => prev + 1)
      }
    },
    [cards, flippedCards, isChecking]
  )

  // Play again without clearing leaderboard
  const playAgain = useCallback(() => {
    setCards(createDeck())
    setFlippedCards([])
    setMoves(0)
    setIsChecking(false)
    setGameWon(false)
    setShakeCards([])
    setPulseCards([])
  }, [])

  // Restart the game and clear leaderboard
  const restartGame = useCallback(() => {
    playAgain()
    setTopScores([])
    localStorage.removeItem("memoryMatchTopScores")
  }, [playAgain])

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800 flex flex-col items-center justify-center p-4">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-2 tracking-tight">
          Memory Match
        </h1>
        <p className="text-indigo-200 text-sm md:text-base">
          Find all matching pairs to win!
        </p>
      </div>

      {/* Score Panel */}
      <div className="flex gap-4 mb-6">
        <div className="bg-white/10 backdrop-blur-md rounded-xl px-4 py-2 flex items-center gap-2 border border-white/20">
          <Zap className="w-5 h-5 text-yellow-400" />
          <div className="text-white">
            <span className="text-xs text-indigo-200 block">Moves</span>
            <span className="font-bold text-lg">{moves}</span>
          </div>
        </div>
        <div className="bg-white/10 backdrop-blur-md rounded-xl px-4 py-2 flex items-center gap-2 border border-white/20">
          <Trophy className="w-5 h-5 text-yellow-400" />
          <div className="text-white">
            <span className="text-xs text-indigo-200 block">Best</span>
            <span className="font-bold text-lg">
              {topScores.length > 0 ? topScores[0] : "—"}
            </span>
          </div>
        </div>
      </div>

      {/* Top 5 Leaderboard */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl px-4 py-3 mb-6 border border-white/20 w-full max-w-[400px]">
        <h3 className="text-sm font-semibold text-indigo-200 mb-3 flex items-center justify-center gap-2">
          <Trophy className="w-4 h-4 text-yellow-400" />
          Top 5 Scores
        </h3>
        <div className="flex gap-2 justify-center">
          {[0, 1, 2, 3, 4].map((index) => (
            <div
              key={index}
              className={`
                flex flex-col items-center px-3 py-1.5 rounded-lg min-w-[50px]
                ${index === 0 && topScores[index] !== undefined ? "bg-yellow-400/20 text-yellow-400" : "bg-white/10 text-white"}
              `}
            >
              <span className="text-xs text-indigo-200">#{index + 1}</span>
              <span className="font-bold">
                {topScores[index] !== undefined ? topScores[index] : "—"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Game Grid */}
      <div className="grid grid-cols-4 gap-2 md:gap-3 max-w-[400px] w-full perspective-1000">
        {cards.map((card) => (
          <div
            key={card.id}
            onClick={() => handleCardClick(card.id)}
            className={`
              aspect-square cursor-pointer
              ${shakeCards.includes(card.id) ? "animate-shake" : ""}
              ${pulseCards.includes(card.id) ? "animate-pulse-glow" : ""}
            `}
            style={{ perspective: "1000px" }}
          >
            <div
              className={`
                relative w-full h-full transition-transform duration-500
                ${card.isFlipped || card.isMatched ? "rotate-y-180" : ""}
              `}
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Card Back */}
              <div
                className={`
                  absolute inset-0 rounded-xl flex items-center justify-center
                  bg-gradient-to-br from-indigo-500 to-purple-600
                  border-2 border-white/30 shadow-lg
                  hover:from-indigo-400 hover:to-purple-500 hover:scale-105
                  transition-all duration-200
                  ${card.isFlipped || card.isMatched ? "pointer-events-none" : ""}
                `}
                style={{ backfaceVisibility: "hidden" }}
              >
                <span className="text-3xl md:text-4xl text-white/30">?</span>
              </div>

              {/* Card Front */}
              <div
                className={`
                  absolute inset-0 rounded-xl flex items-center justify-center
                  bg-white/20 backdrop-blur-lg border-2 shadow-lg
                  ${
                    card.isMatched
                      ? "border-green-400 bg-green-400/20"
                      : "border-white/40"
                  }
                `}
                style={{
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                }}
              >
                <span className="text-3xl md:text-4xl">{card.emoji}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Restart Button */}
      <Button
        onClick={restartGame}
        className="mt-6 bg-white/10 hover:bg-white/20 text-white border border-white/30 backdrop-blur-md"
        size="lg"
      >
        <RotateCcw className="w-4 h-4 mr-2" />
        Restart Game
      </Button>

      {/* Win Modal */}
      {gameWon && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-8 text-center max-w-sm w-full border border-white/30 shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-3xl font-bold text-white mb-2">
              Congratulations!
            </h2>
            <p className="text-indigo-200 mb-4">
              You found all pairs in{" "}
              <span className="font-bold text-white">{moves}</span> moves!
            </p>
            {topScores.length > 0 && moves === topScores[0] && (
              <p className="text-yellow-400 font-semibold mb-4 flex items-center justify-center gap-2">
                <Trophy className="w-5 h-5" />
                New Best Score!
              </p>
            )}
            <Button
              onClick={playAgain}
              className="bg-white text-indigo-700 hover:bg-indigo-100 font-semibold"
              size="lg"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Play Again
            </Button>
          </div>
        </div>
      )}
    </main>
  )
}
