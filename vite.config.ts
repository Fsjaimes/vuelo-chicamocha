import { defineConfig, loadEnv, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'

/** Las redes sociales piden la dirección completa de la imagen: sale de SITIO en el archivo .env.
    Cuando compila Netlify, la pone él solo en URL. */
const sitio = (url: string): Plugin => ({
  name: 'sitio',
  transformIndexHtml: { order: 'pre', handler(html) {
    if (!url) return html.replaceAll('%SITIO%', './')
    const base = url.replace(/\/*$/, '/')
    return { html: html.replaceAll('%SITIO%', base), tags: [{ tag: 'link', attrs: { rel: 'canonical', href: base }, injectTo: 'head' }, { tag: 'meta', attrs: { property: 'og:url', content: base }, injectTo: 'head' }] }
  } },
  buildStart() { if (!url) this.warn('Falta SITIO en .env: la vista previa al compartir necesita la dirección final de la página.') },
})

export default defineConfig(({ mode }) => ({
  base: './', // funciona en cualquier carpeta o subdominio estático
  plugins: [vue(), sitio(loadEnv(mode, '.', 'SITIO').SITIO || (process.env.NETLIFY && process.env.URL) || '')],
  build: { chunkSizeWarningLimit: 900, assetsInlineLimit: 0 },
}))
