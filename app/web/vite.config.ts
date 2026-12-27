import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    // During development the API runs separately. API=https://192.168.77.10 uses the lab VMs.
    proxy: { '^/(api|readyz)': { target: process.env.API ?? 'http://localhost:8080', secure: false } },
  },
});
