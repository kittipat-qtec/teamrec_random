import { useState, useRef } from 'react'
import type { KeyboardEvent, ChangeEvent, ClipboardEvent } from 'react'

interface Props {
    onAdd: (name: string) => void
    onAddBulk: (text: string) => void
}

export function NameInput({ onAdd, onAddBulk }: Props) {
    const [value, setValue] = useState('')
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    const handleAdd = () => {
        if (!value.trim()) return

        // Always treat as bulk if there's any newline or comma, otherwise single add
        if (value.includes(',') || value.includes('\n')) {
            onAddBulk(value)
        } else {
            onAdd(value)
        }

        setValue('')
        textareaRef.current?.focus()
    }

    const handleKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        // Ctrl+Enter or Cmd+Enter submits the names
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault()
            handleAdd()
        }
    }

    const handlePaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
        const text = e.clipboardData.getData('text')
        if (text.includes('\n') || text.includes(',')) {
            e.preventDefault()
            onAddBulk(text)
            setValue('')
        }
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <textarea
                ref={textareaRef}
                id="name-input"
                className="name-textarea"
                placeholder="พิมพ์ชื่อที่นี่ (กด Enter เพื่อขึ้นบรรทัดใหม่เติมชื่อได้เลย)&#13;&#10;&#13;&#10;เคล็ดลับ: กด Ctrl+Enter หรือกดปุ่มด้านล่างเพื่อเพิ่มชื่อเข้าสู่ระบบ"
                value={value}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setValue(e.target.value)}
                onKeyDown={handleKey}
                onPaste={handlePaste}
                autoComplete="off"
            />
            <button className="btn-add-explicit" onClick={handleAdd} id="btn-add-name">
                ➕ เพิ่มรายชื่อนี้
            </button>
        </div>
    )
}
