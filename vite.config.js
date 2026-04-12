import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          maps: ["leaflet", "react-leaflet"],
          charts: ["recharts"],
          payments: ["@paypal/react-paypal-js", "@stripe/react-stripe-js", "@stripe/stripe-js"],
          animation: ["framer-motion", "motion"],
        },
      },
    },
  },
})
