import { defineConfig, type Plugin } from 'vite'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { TanStackRouterVite } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const RESUME_HEAD = {
  title: 'Max Millien | Résumé',
  description:
    'Full-stack and platform engineer who builds and operates production AI systems end-to-end.',
  url: 'https://maxmillienwrites.com/resume',
  image: 'https://maxmillienwrites.com/headshot.jpeg',
}

/**
 * Link previews read the served HTML and never run the app, so every route shares
 * index.html's card. This writes dist/resume.html, the same app shell with the
 * résumé's own head; Hosting's cleanUrls serves it at /resume.
 */
function resumeHtml(): Plugin {
  let outDir = ''
  return {
    name: 'resume-html',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      const { title, description, url, image } = RESUME_HEAD
      let html = readFileSync(path.join(outDir, 'index.html'), 'utf8')
      const swap = (pattern: RegExp, value: string) => {
        if (!pattern.test(html)) throw new Error(`resume-html: nothing in index.html matches ${pattern}`)
        html = html.replace(pattern, value)
      }
      const meta = (key: string, value: string) =>
        swap(new RegExp(`(<meta (?:name|property)="${key}"\\s+content=")[^"]*`), `$1${value}`)

      swap(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
      swap(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
      meta('description', description)
      meta('og:site_name', 'Max Millien')
      meta('og:url', url)
      meta('og:title', title)
      meta('og:description', description)
      meta('og:image', image)
      meta('og:image:width', '1024')
      meta('og:image:height', '1016')
      meta('twitter:card', 'summary')
      meta('twitter:url', url)
      meta('twitter:title', title)
      meta('twitter:description', description)
      meta('twitter:image', image)
      writeFileSync(path.join(outDir, 'resume.html'), html)
    },
  }
}

export default defineConfig({
  plugins: [
    TanStackRouterVite({
      target: 'react',
      autoCodeSplitting: true,
      routesDirectory: './src/routes',
      generatedRouteTree: './src/routeTree.gen.ts',
    }),
    react(),
    tailwindcss(),
    resumeHtml(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
