import { useState, useRef, useCallback } from 'react'
import type { NameEntry } from './useNameList'
import { playTickSound } from '../utils/audio'

export type SpinPhase = 'idle' | 'spinning' | 'slowing' | 'revealing' | 'done'

export function useRandomizer(activeNames: NameEntry[], soundEnabled: boolean) {
    const [phase, setPhase] = useState<SpinPhase>('idle')
    const [displayName, setDisplayName] = useState<string>('')
    const [winner, setWinner] = useState<NameEntry | null>(null)

    const winnerRef = useRef<NameEntry | null>(null)
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
    const timeoutRefs = useRef<ReturnType<typeof setTimeout>[]>([])
    const soundRef = useRef(soundEnabled)
    soundRef.current = soundEnabled

    const clearTimers = useCallback(() => {
        if (intervalRef.current) clearInterval(intervalRef.current)
        timeoutRefs.current.forEach(clearTimeout)
        timeoutRefs.current = []
    }, [])

    const pickRandom = (pool: NameEntry[]): NameEntry =>
        pool[Math.floor(Math.random() * pool.length)]

    const spin = useCallback(() => {
        if (activeNames.length === 0) return
        if (phase === 'spinning' || phase === 'slowing' || phase === 'revealing') return

        clearTimers()
        const pool = [...activeNames]
        const selected = pickRandom(pool)
        winnerRef.current = selected

        setWinner(null)
        setPhase('spinning')

        let tickCount = 0
        setDisplayName(pickRandom(pool).name)
        if (soundRef.current) playTickSound()

        intervalRef.current = setInterval(() => {
            setDisplayName(pickRandom(pool).name)
            tickCount++
            if (soundRef.current && tickCount % 3 === 0) playTickSound()
        }, 60)

        const t1 = setTimeout(() => {
            clearInterval(intervalRef.current!)
            setPhase('slowing')
            intervalRef.current = setInterval(() => {
                setDisplayName(pickRandom(pool).name)
                if (soundRef.current) playTickSound()
            }, 170)
        }, 1400)

        const t2 = setTimeout(() => {
            clearInterval(intervalRef.current!)
            intervalRef.current = setInterval(() => {
                setDisplayName(pickRandom(pool).name)
            }, 310)
        }, 2300)

        const t3 = setTimeout(() => {
            clearInterval(intervalRef.current!)
            const finalWinner = winnerRef.current!
            setPhase('revealing')
            setDisplayName(finalWinner.name)
            setWinner(finalWinner)

            const t4 = setTimeout(() => {
                setPhase('done')
            }, 800)
            timeoutRefs.current.push(t4)
        }, 3100)

        timeoutRefs.current.push(t1, t2, t3)
    }, [activeNames, phase, clearTimers])

    const reset = useCallback(() => {
        clearTimers()
        winnerRef.current = null
        setPhase('idle')
        setDisplayName('')
        setWinner(null)
    }, [clearTimers])

    return { phase, displayName, winner, spin, reset }
}
