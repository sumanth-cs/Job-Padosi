import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  // define: {
  //   'import.meta.env.VITE_API_URL': JSON.stringify(
  //     process.env.NODE_ENV === 'production'
  //       ? 'https://job-padosi-website-91cb.onrender.com/api'
  //       : 'http://localhost:5000/api' 
  //   ),
  // },
  define: {
    'import.meta.env.VITE_API_URL': JSON.stringify(
      process.env.NODE_ENV === 'production'
        ? 'https://jobpadosi.com/api' 
        : 'http://localhost:5000/api'
    ),
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});