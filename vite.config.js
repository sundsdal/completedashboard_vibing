import path from "path" // Import path module
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { // Add resolve configuration
    alias: {
      "@": path.resolve(__dirname, "./src"), // Map @ to the src directory
    },
  },
  // Removed optimizeDeps configuration
  server: {
    mime: {
      // Ensure .mjs files are served with the correct MIME type
      '.mjs': 'application/javascript',
    },
  },
})
