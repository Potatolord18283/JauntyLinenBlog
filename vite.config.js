import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  const firebaseConfig = JSON.stringify({
    apiKey: env.VITE_FIREBASE_API_KEY || '',
    authDomain: `${env.VITE_FIREBASE_PROJECT_ID || ''}.firebaseapp.com`,
    projectId: env.VITE_FIREBASE_PROJECT_ID || '',
    storageBucket: `${env.VITE_FIREBASE_PROJECT_ID || ''}.firebasestorage.app`,
    appId: env.VITE_FIREBASE_APP_ID || '',
  });

  return {
    plugins: [react()],
    server: {
      host: '0.0.0.0',
      port: 5000,
      allowedHosts: true,
    },
    define: {
      __firebase_config: JSON.stringify(firebaseConfig),
      __app_id: JSON.stringify(env.VITE_FIREBASE_APP_ID || 'galaxy-games-v1'),
      __initial_auth_token: JSON.stringify(''),
    },
  };
});
