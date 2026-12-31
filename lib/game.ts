export interface Card {
  id: number
  emoji: string
  isFlipped: boolean
  isMatched: boolean
}

export const EMOJIS = ['🧩', '🚀', '💎', '🌈', '🍎', '🦄', '⚡', '🍀']
export const PAIR_COUNT = EMOJIS.length

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

export function createDeck(): Card[] {
  const pairs = [...EMOJIS, ...EMOJIS]
  return shuffleArray(pairs).map((emoji, index) => ({
    id: index,
    emoji,
    isFlipped: false,
    isMatched: false,
  }))
}
