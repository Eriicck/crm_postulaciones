/**
 * Configuración necesaria para que PostCSS (el procesador de CSS de Vite)
 * ejecute Tailwind CSS y Autoprefixer.
 */
export default {
  plugins: {
    // 1. Ejecuta Tailwind CSS para procesar las clases de los componentes.
    tailwindcss: {},
    // 2. Ejecuta Autoprefixer para añadir prefijos de navegador automáticamente.
    autoprefixer: {},
  },
}
