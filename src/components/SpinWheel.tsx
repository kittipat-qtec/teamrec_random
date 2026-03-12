import { AnimatePresence, motion } from 'framer-motion'
import type { SpinPhase } from '../hooks/useRandomizer'

interface Props {
    phase: SpinPhase
    displayName: string
    hasNames: boolean
}

export function SpinWheel({ phase, displayName, hasNames }: Props) {
    const isSpinning = phase === 'spinning' || phase === 'slowing'
    const isRevealing = phase === 'revealing' || phase === 'done'

    return (
        <div
            className={`spin-display ${isSpinning ? 'is-spinning' : ''} ${isRevealing ? 'is-winner' : ''}`}
            id="spin-display"
            aria-live="polite"
        >

            {/* ── Main content ── */}
            {!hasNames && phase === 'idle' ? (
                <p className="spin-placeholder">✨ เพิ่มชื่อเพื่อเริ่มต้น</p>
            ) : phase === 'idle' ? (
                <p className="spin-placeholder">🎯 กดปุ่ม "สุ่มชื่อ!" เพื่อเริ่ม</p>
            ) : (
                <div className="spin-name-wrap" style={{ position: 'relative', height: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <AnimatePresence mode="popLayout">
                        <motion.div
                            key={isRevealing ? `win-${displayName}` : `spin-${displayName}-${Date.now()}`}
                            className={`spin-name ${isSpinning ? 'spinning-text' : ''} ${isRevealing ? 'winner-text' : ''}`}
                            initial={isRevealing
                                ? { opacity: 0, scale: 0.35, y: 16 }
                                : { opacity: 0, y: -80, scale: 0.9, filter: 'blur(4px)' }
                            }
                            animate={isRevealing
                                ? { opacity: 1, scale: 1, y: 0 }
                                : { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }
                            }
                            exit={isRevealing
                                ? undefined
                                : { opacity: 0, y: 80, scale: 0.9, filter: 'blur(4px)' }
                            }
                            transition={isRevealing
                                ? { type: 'spring', stiffness: 260, damping: 16 }
                                // Super fast linear transition for slot machine blur effect
                                : { duration: 0.08, ease: 'linear' }
                            }
                            style={{
                                position: isRevealing ? 'relative' : 'absolute',
                                width: '100%',
                                left: 0
                            }}
                        >
                            {displayName}
                        </motion.div>
                    </AnimatePresence>
                </div>
            )}
        </div>
    )
}
