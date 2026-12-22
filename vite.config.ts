import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // Also rewrites newer CSS, such as light-dark(), for older browsers
  build: { cssMinify: 'lightningcss', rollupOptions: { input: ['index.html', 'retro.html'] } },
  plugins: [
    react({
      babel: {
        plugins: [['babel-plugin-react-compiler']],
      },
    }),
  ],
})
