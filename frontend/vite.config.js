import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from "path"

// Vite configuration for Job Padosi frontend
export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
    server: {
        // Proxy API requests to backend server during development
        proxy: {
            '/api': {
                target: 'http://localhost:5000',
                changeOrigin: true,
                secure: false,
            },
        },
    },
});