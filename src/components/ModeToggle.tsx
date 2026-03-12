type Mode = 'eliminate' | 'stay'

interface Props {
    mode: Mode
    onChange: (mode: Mode) => void
    disabled?: boolean
}

const modes: { key: Mode; icon: string; label: string; desc: string }[] = [
    {
        key: 'eliminate',
        icon: '🔥',
        label: 'คัดออก',
        desc: 'ชื่อที่ถูกสุ่มจะถูกย้ายออกและไม่ถูกสุ่มซ้ำ',
    },
    {
        key: 'stay',
        icon: '🔁',
        label: 'อยู่ต่อ',
        desc: 'ชื่อที่ถูกสุ่มยังคงอยู่ในรายการ สุ่มซ้ำได้',
    },
]

export function ModeToggle({ mode, onChange, disabled }: Props) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <span className="panel-title">โหมดการสุ่ม</span>
            <div className="mode-toggle" role="group" aria-label="เลือกโหมดการสุ่ม">
                {modes.map(m => (
                    <button
                        key={m.key}
                        id={`mode-btn-${m.key}`}
                        className={`mode-btn ${mode === m.key ? 'active' : ''}`}
                        onClick={() => onChange(m.key)}
                        disabled={disabled}
                        aria-pressed={mode === m.key}
                    >
                        <span className="mode-icon">{m.icon}</span>
                        {m.label}
                    </button>
                ))}
            </div>
            <p className="mode-description">
                {modes.find(m => m.key === mode)?.desc}
            </p>
        </div>
    )
}
