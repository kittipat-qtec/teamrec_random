import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNameList } from './hooks/useNameList'
import { useRandomizer } from './hooks/useRandomizer'
import { NameInput } from './components/NameInput'
import { NameList } from './components/NameList'
import { ModeToggle } from './components/ModeToggle'
import { SpinWheel } from './components/SpinWheel'
import { ConfettiCanvas } from './components/ConfettiCanvas'
import { playRevealChime } from './utils/audio'
import type { NameEntry } from './hooks/useNameList'

type Mode = 'eliminate' | 'stay'

export default function App() {
    const [mode, setMode] = useState<Mode>('eliminate')
    const [soundEnabled, setSoundEnabled] = useState(true)
    const [confetti, setConfetti] = useState(false)
    const [confettiKey, setConfettiKey] = useState(0)
    const [pickCount, setPickCount] = useState(0)

    const prevPhaseRef = useRef<string>('idle')
    const eliminatedRef = useRef<HTMLDivElement>(null)

    const {
        activeNames,
        eliminatedNames,
        addName,
        addBulk,
        removeName,
        eliminateName,
        restoreName,
        resetRound,
        clearAll,
    } = useNameList()

    const { phase, displayName, winner, spin, reset } = useRandomizer(
        activeNames,
        soundEnabled
    )

    // ── Handle phase transitions ──────────────────────────────────────────────
    useEffect(() => {
        const prev = prevPhaseRef.current
        prevPhaseRef.current = phase

        if (phase === 'revealing' && prev !== 'revealing') {
            setConfettiKey((k: number) => k + 1)
            setConfetti(true)
            if (soundEnabled) playRevealChime()
            const t = setTimeout(() => setConfetti(false), 3500)
            return () => clearTimeout(t)
        }

        if (phase === 'done' && prev !== 'done' && winner) {
            setPickCount((n: number) => n + 1)
            if (mode === 'eliminate') {
                eliminateName(winner)
            }
        }
    }, [phase, winner, mode, soundEnabled, eliminateName])

    // Auto-scroll eliminated list to bottom when a new item is added
    useEffect(() => {
        if (eliminatedRef.current) {
            const el = eliminatedRef.current
            el.scrollTop = el.scrollHeight
        }
    }, [eliminatedNames.length])

    const isSpinning = phase === 'spinning' || phase === 'slowing'
    const isRevealing = phase === 'revealing'
    const isDone = phase === 'done'
    const canSpin = activeNames.length > 0 && !isSpinning && !isRevealing

    const handleSpinBtn = () => spin()

    const handleReset = () => {
        reset()
        resetRound(eliminatedNames)
        setPickCount(0)
    }

    const handleClearAll = () => {
        reset()
        clearAll()
        setPickCount(0)
    }

    const totalNames = activeNames.length + eliminatedNames.length

    return (
        <div className="app">
            {/* Background orbs */}
            <div className="bg-orbs" aria-hidden="true">
                <div className="bg-orb bg-orb-1" />
                <div className="bg-orb bg-orb-2" />
                <div className="bg-orb bg-orb-3" />
            </div>

            <ConfettiCanvas key={confettiKey} active={confetti} />
            {(isRevealing || isDone) && <div className="winner-flash" />}

            {/* ── Header ── */}
            <header className="app-header">
                <h1 className="header-title">🎲 Random Name Picker</h1>
                <p className="header-sub">ระบบสุ่มสุดปังปุริเย่</p>
            </header>

            <main className="app-layout">
                {/* ── Left Panel: Name Management ── */}
                <aside className="panel" aria-label="จัดการรายชื่อ">
                    <NameInput onAdd={addName} onAddBulk={addBulk} />
                    <div className="divider" />
                    <NameList
                        names={activeNames}
                        onRemove={removeName}
                        winnerId={winner?.id ?? null}
                        label="รายชื่อที่รอสุ่ม"
                        emptyText={"ยังไม่มีชื่อ\nเพิ่มชื่อด้านบนได้เลย 👆"}
                        badgeClass="purple"
                    />
                    {totalNames > 0 && (
                        <div className="action-row">
                            {eliminatedNames.length > 0 && (
                                <button id="btn-reset-round" className="btn-reset" onClick={handleReset}>
                                    🔄 รีเซ็ตรอบใหม่
                                </button>
                            )}
                            <button id="btn-clear-all" className="btn-clear-all" onClick={handleClearAll}>
                                🗑️ ล้างทั้งหมด
                            </button>
                        </div>
                    )}
                </aside>

                {/* ── Center: Spin Stage ── */}
                <section className="spin-stage" aria-label="เวทีสุ่ม">
                    {/* Pick counter */}
                    {pickCount > 0 && (
                        <motion.div
                            className="pick-counter"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                        >
                            🏆 สุ่มไปแล้ว {pickCount} / {totalNames} ครั้ง
                        </motion.div>
                    )}

                    <SpinWheel
                        phase={phase}
                        displayName={displayName}
                        hasNames={activeNames.length > 0}
                    />

                    <ModeToggle mode={mode} onChange={setMode} disabled={isSpinning} />

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
                        {/* Winner label */}
                        <AnimatePresence mode="wait">
                            {(isRevealing || isDone) && winner && (
                                <motion.div
                                    key="winner-label"
                                    className="winner-label"
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0 }}
                                >
                                    🏆 ผู้ถูกเลือก
                                    {mode === 'eliminate' && activeNames.length === 0
                                        ? ' — ทุกชื่อถูกเลือกหมดแล้ว!' : ''}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Spin button + sound toggle */}
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                            <motion.button
                                id="btn-spin"
                                className={`btn-spin ${isSpinning ? 'is-spinning' : ''}`}
                                onClick={handleSpinBtn}
                                disabled={!canSpin}
                                whileTap={{ scale: 0.96 }}
                            >
                                {isSpinning
                                    ? '⏳ กำลังสุ่ม...'
                                    : isDone
                                        ? '🔄 สุ่มอีกครั้ง'
                                        : '🎲 สุ่มชื่อ!'}
                            </motion.button>

                            <button
                                id="btn-sound"
                                className={`btn-sound ${soundEnabled ? 'active' : ''}`}
                                onClick={() => setSoundEnabled((v: boolean) => !v)}
                                title={soundEnabled ? 'ปิดเสียง' : 'เปิดเสียง'}
                                aria-pressed={soundEnabled}
                            >
                                {soundEnabled ? '🔊' : '🔇'}
                            </button>
                        </div>

                        {activeNames.length === 0 && eliminatedNames.length > 0 && (
                            <motion.button
                                className="btn-reset"
                                onClick={handleReset}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                id="btn-reset-all"
                            >
                                🔄 รีเซ็ตรอบใหม่
                            </motion.button>
                        )}
                    </div>
                </section>

                {/* ── Right Panel: History / Eliminated ── */}
                <aside className="panel" aria-label="รายชื่อที่เลือกแล้ว">
                    <div className="list-header">
                        <span className="panel-title">
                            {mode === 'eliminate' ? '🔥 ผู้ที่ถูกเลือกแล้ว' : '📋 ประวัติการสุ่ม'}
                        </span>
                        <span className="badge red">{eliminatedNames.length}</span>
                    </div>

                    <div className="eliminated-section" ref={eliminatedRef} style={{ overflowY: 'auto', flex: 1 }}>
                        <AnimatePresence initial={false}>
                            {eliminatedNames.length === 0 ? (
                                <p className="empty-list">ยังไม่มีผู้ที่ถูกเลือก</p>
                            ) : (
                                eliminatedNames.map((entry: NameEntry, idx: number) => {
                                    const isLatest = idx === eliminatedNames.length - 1
                                    return (
                                        <motion.div
                                            key={entry.id}
                                            layout
                                            initial={{ opacity: 0, x: 24 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0 }}
                                            transition={{ duration: 0.22 }}
                                            className={`eliminated-item ${isLatest ? 'winner-item' : ''}`}
                                            id={`elim-item-${entry.id}`}
                                            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                                        >
                                            <span className="elim-num" style={{ fontSize: '1rem' }}>#{idx + 1}</span>
                                            <span className="elim-dot" />
                                            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '1.05rem' }}>
                                                {entry.name}
                                            </span>
                                            {mode === 'eliminate' && (
                                                <button
                                                    className="btn-remove"
                                                    onClick={() => restoreName(entry.id)}
                                                    title="เอากลับเข้ารายชื่อสุ่ม"
                                                    style={{ width: '28px', height: '28px', fontSize: '1rem' }}
                                                >
                                                    ↩️
                                                </button>
                                            )}
                                        </motion.div>
                                    )
                                })
                            )}
                        </AnimatePresence>
                    </div>
                </aside>
            </main>
        </div>
    )
}
