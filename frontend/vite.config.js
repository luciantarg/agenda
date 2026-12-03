import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Encaminha /api para o backend, evitando problemas de CORS no desenvolvimento.
    proxy: {
      "/api": "http://localhost:3001",
    },
  },
});
