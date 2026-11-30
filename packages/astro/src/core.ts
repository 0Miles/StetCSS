import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { AstroIntegration } from 'astro'
import vitePlugin from '@stet-css/vite'
import type { IntegrationOptions } from './options'

export default function stetCSS(options: IntegrationOptions = {}): AstroIntegration {
  return {
    name: '@stet-css/astro',
    hooks: {
      'astro:config:setup': ({ config, updateConfig }) => {
        // `.md` is no project source (#295), but a Markdown file under the pages directory is a page.
        // A glob's `**` skips dot directories; Astro routes one of them, `.well-known`.
        const pagesDir = fileURLToPath(new URL('pages/', config.srcDir))
        const markdownPages = [join(pagesDir, '**/*.md'), join(pagesDir, '**/.well-known/**/*.md')]
        updateConfig({
          vite: {
            plugins: [vitePlugin(options, { name: '@stet-css/astro', include: markdownPages }) as never]
          }
        })
      }
    },
  }
}
