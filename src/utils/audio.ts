// Web Audio API — plays a pleasant chime on winner reveal
// No external library needed

let ctx: AudioContext | null = null

function getCtx(): AudioContext {
    if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    return ctx
}

export function playRevealChime() {
    try {
        const ac = getCtx()
        // Resume context if suspended (browser autoplay policy)
        if (ac.state === 'suspended') ac.resume()

        const now = ac.currentTime
        // Layer three sine waves for a rich chime
        const notes = [523.25, 659.25, 783.99] // C5 E5 G5 (major chord)

        notes.forEach((freq, i) => {
            const osc = ac.createOscillator()
            const gain = ac.createGain()

            osc.connect(gain)
            gain.connect(ac.destination)

            osc.type = 'sine'
            osc.frequency.setValueAtTime(freq, now + i * 0.06)

            gain.gain.setValueAtTime(0, now + i * 0.06)
            gain.gain.linearRampToValueAtTime(0.18, now + i * 0.06 + 0.04)
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 1.2)

            osc.start(now + i * 0.06)
            osc.stop(now + i * 0.06 + 1.3)
        })
    } catch {
        // Ignore — audio is optional
    }
}

export function playTickSound() {
    try {
        const ac = getCtx()
        if (ac.state === 'suspended') ac.resume()

        const now = ac.currentTime
        const osc = ac.createOscillator()
        const gain = ac.createGain()

        osc.connect(gain)
        gain.connect(ac.destination)
        osc.type = 'square'
        osc.frequency.setValueAtTime(880, now)
        gain.gain.setValueAtTime(0.04, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06)
        osc.start(now)
        osc.stop(now + 0.07)
    } catch { /* ignore */ }
}
