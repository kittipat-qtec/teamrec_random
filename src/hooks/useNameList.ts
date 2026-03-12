import { useState, useCallback } from 'react'

export interface NameEntry {
    id: string
    name: string
}

function makeId(): string {
    return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

export function useNameList() {
    const [activeNames, setActiveNames] = useState<NameEntry[]>([])
    const [eliminatedNames, setEliminatedNames] = useState<NameEntry[]>([])

    // Helper to check if name already exists (case-insensitive)
    const isDuplicate = (name: string, active: NameEntry[], elim: NameEntry[]) => {
        const lower = name.toLowerCase()
        return active.some(e => e.name.toLowerCase() === lower) ||
            elim.some(e => e.name.toLowerCase() === lower)
    }

    const addName = useCallback((name: string) => {
        const trimmed = name.trim()
        if (!trimmed) return

        setActiveNames(prevActive => {
            setEliminatedNames(prevElim => {
                if (isDuplicate(trimmed, prevActive, prevElim)) return prevElim
                return prevElim
            })
            if (isDuplicate(trimmed, prevActive, eliminatedNames)) return prevActive
            const entry: NameEntry = { id: makeId(), name: trimmed }
            return [...prevActive, entry]
        })
    }, [eliminatedNames])

    const addBulk = useCallback((text: string) => {
        const names = text.split(/[\n,]+/).map((s: string) => s.trim()).filter(Boolean)
        if (!names.length) return

        setActiveNames(prevActive => {
            // Filter out names that already exist
            const newNames = names.filter(n => !isDuplicate(n, prevActive, eliminatedNames))
            // Also filter duplicates within the incoming array itself
            const uniqueNewNames = Array.from(new Set(newNames.map(n => n.toLowerCase())))
                .map(lower => newNames.find(n => n.toLowerCase() === lower)!)

            if (!uniqueNewNames.length) return prevActive

            const entries: NameEntry[] = uniqueNewNames.map(name => ({ id: makeId(), name }))
            return [...prevActive, ...entries]
        })
    }, [eliminatedNames])

    const removeName = useCallback((id: string) => {
        setActiveNames((prev: NameEntry[]) => prev.filter((e: NameEntry) => e.id !== id))
        setEliminatedNames((prev: NameEntry[]) => prev.filter((e: NameEntry) => e.id !== id))
    }, [])

    const eliminateName = useCallback((entry: NameEntry) => {
        setActiveNames((prev: NameEntry[]) => prev.filter((e: NameEntry) => e.id !== entry.id))
        setEliminatedNames((prev: NameEntry[]) => [...prev, entry])
    }, [])

    const restoreName = useCallback((id: string) => {
        setEliminatedNames(prev => {
            const entryToRestore = prev.find(e => e.id === id)
            if (entryToRestore) {
                setActiveNames(act => [...act, entryToRestore])
                return prev.filter(e => e.id !== id)
            }
            return prev
        })
    }, [])

    // Move all eliminated names back to active list
    const resetRound = useCallback((currentEliminated: NameEntry[]) => {
        setActiveNames((prev: NameEntry[]) => [...currentEliminated, ...prev])
        setEliminatedNames([])
    }, [])

    const clearAll = useCallback(() => {
        setActiveNames([])
        setEliminatedNames([])
    }, [])

    return { activeNames, eliminatedNames, addName, addBulk, removeName, eliminateName, restoreName, resetRound, clearAll }
}
