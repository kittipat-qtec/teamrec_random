import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Set base to '/' for local dev and custom domain, or '/repo-name/' for GitHub Pages
// Change '/teamrec-random/' to match your GitHub repository name
export default defineConfig({
    plugins: [react()],
    base: '/teamrec_random/',
})
