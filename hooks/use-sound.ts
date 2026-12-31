'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { playSound, type SoundName } from '@/lib/sound'

const MUTED_KEY = 'memoryMatchMuted'

export function useSound() {
  const [muted, setMuted] = useState(false)
  const mutedRef = useRef(false)

  useEffect(() => {
    const stored = localStorage.getItem(MUTED_KEY) === 'true'
    mutedRef.current = stored
    setMuted(stored)
  }, [])

  const toggleMuted = useCallback(() => {
    const next = !mutedRef.current
    mutedRef.current = next
    setMuted(next)
    localStorage.setItem(MUTED_KEY, String(next))
    if (!next) playSound('click')
  }, [])

  const play = useCallback((name: SoundName) => {
    if (mutedRef.current) return
    playSound(name)
  }, [])

  return { muted, toggleMuted, play }
}
