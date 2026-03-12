import { AnimatePresence, motion } from 'framer-motion'
import type { NameEntry } from '../hooks/useNameList'

interface Props {
    names: NameEntry[]
    onRemove: (id: string) => void
    winnerId?: string | null
    label: string
    emptyText: string
    badgeClass?: string
}

export function NameList({ names, onRemove, winnerId, label, emptyText, badgeClass }: Props) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, minHeight: 0 }}>
            <div className="list-header">
                <span className="panel-title">{label}</span>
                <span className={`badge ${badgeClass ?? ''}`}>{names.length}</span>
            </div>
            <div className="name-list-scroll">
                {names.length === 0 ? (
                    <p className="empty-list">{emptyText}</p>
                ) : (
                    <AnimatePresence initial={false}>
                        {names.map((entry, idx) => (
                            <motion.div
                                key={entry.id}
                                layout
                                initial={{ opacity: 0, y: -8, scale: 0.94 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, x: -24, scale: 0.88 }}
                                transition={{ duration: 0.18, ease: 'easeOut' }}
                                className={`name-item ${entry.id === winnerId ? 'winner-highlight' : ''}`}
                                id={`name-item-${entry.id}`}
                            >
                                <span className="name-item-index">{idx + 1}</span>
                                <span className="name-item-text">{entry.name}</span>
                                <button
                                    className="btn-remove"
                                    onClick={() => onRemove(entry.id)}
                                    title="ลบชื่อนี้"
                                    id={`btn-remove-${entry.id}`}
                                >
                                    ×
                                </button>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                )}
            </div>
        </div>
    )
}
