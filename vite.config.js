// vite.config.js
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',         
        admin: 'admin.html',        
        user: 'user.html',          
        booklist: 'booklist.html',  
      },
    },
  },
});