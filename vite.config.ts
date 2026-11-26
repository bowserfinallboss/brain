import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const port = process.env.PORT ? Number(process.env.PORT) : 5173

export default defineConfig({
  plugins: [react()],
  server: {
    port,
    strictPort: !!process.env.PORT,
  },
})
