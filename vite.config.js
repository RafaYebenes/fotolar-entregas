import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  // Cargar variables de entorno del directorio actual
  const env = loadEnv(mode, process.cwd(), '');
  const port = env.PORT || 3005;

  return {
    server: {
      proxy: {
        '/api': {
          target: `http://localhost:${port}`,
          changeOrigin: true,
        },
        '/admin': {
          target: `http://localhost:${port}`,
          changeOrigin: true,
        },
      },
    },
  };
});
