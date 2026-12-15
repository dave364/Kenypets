import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/* EN PRODUCCION, PREACT EN LUGAR DE REACT
   =======================================
   El codigo de la tienda es React y sigue siendo React: nadie tiene que
   escribir distinto. Lo que cambia es la biblioteca que lo ejecuta en la
   version publicada. Preact entiende el mismo codigo a traves de
   "preact/compat" y pesa una decima parte que react-dom.

   Por que: react-dom era el 75% del JavaScript de la pagina, y en un
   celular la pantalla queda vacia hasta que ese JavaScript baja y
   arranca. Medido en un celular de gama media simulado con 4G flojo,
   mediana de 11 cargas:

                       React     Preact
     JavaScript        85 KB     35 KB   (comprimido)
     Primer dibujo     1160 ms   832 ms
     Primer producto   1432 ms   1093 ms

   Antes de cambiarlo se recorrio la tienda entera en las dos versiones
   (buscar, filtrar, paginar, carrito, cuenta, menu del celular, ficha de
   producto, paginas sueltas y las seis pantallas del panel): mismos
   resultados en los 29 pasos, cero errores, y las capturas de la pagina
   completa identicas pixel a pixel.

   SOLO AL CONSTRUIR (command === 'build'). En "npm run dev" sigue
   corriendo React de verdad: la recarga en caliente de @vitejs/plugin-react
   esta hecha para React y con Preact no anda bien. Ademas deja la
   comparacion siempre a mano: si algo se ve raro solo en la pagina
   publicada, se prueba en dev y se sabe si es de Preact o no.

   PARA VOLVER A REACT: borrar el bloque "alias" de abajo y listo. No hay
   que tocar ningun componente.

   Una regla que con Preact importa mas: ningun "return" antes del ultimo
   hook de un componente. "npm run lint" lo controla. */
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: '/Kenypets/',
  cacheDir: '.vite-cache',
  resolve: command === 'build' ? {
    alias: {
      'react-dom/client': 'preact/compat/client',
      'react-dom/test-utils': 'preact/test-utils',
      'react-dom': 'preact/compat',
      'react/jsx-runtime': 'preact/jsx-runtime',
      'react/jsx-dev-runtime': 'preact/jsx-dev-runtime',
      'react': 'preact/compat',
    },
  } : {},
}))
