import { defineConfig, loadEnv, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'

/** Las redes sociales piden la dirección completa de la imagen: sale de SITIO en el archivo .env.
    Vercel y Netlify la ponen solos al compilar. */
const sitio = (url: string): Plugin => ({
  name: 'sitio',
  transformIndexHtml: { order: 'pre', handler(html) {
    if (!url) return html.replaceAll('%SITIO%', './')
    const base = url.replace(/\/*$/, '/')
    return { html: html.replaceAll('%SITIO%', base), tags: [{ tag: 'link', attrs: { rel: 'canonical', href: base }, injectTo: 'head' }, { tag: 'meta', attrs: { property: 'og:url', content: base }, injectTo: 'head' }] }
  } },
  buildStart() { if (!url) this.warn('Falta SITIO en .env: la vista previa al compartir necesita la dirección final de la página.') },
})

const { VERCEL_PROJECT_PRODUCTION_URL: vercel, NETLIFY, URL: netlify } = process.env
const publicada = vercel ? `https://${vercel}` : NETLIFY && netlify || ''

export default defineConfig(({ mode }) => ({
  base: './', // funciona en cualquier carpeta o subdominio estático
  plugins: [vue(), sitio(loadEnv(mode, '.', 'SITIO').SITIO || publicada)],
  build: { chunkSizeWarningLimit: 900, assetsInlineLimit: 0 },
}))
