import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import pkg from './package.json' with { type: 'json' }

// Gera dist/version.json com a versão, o commit e o horário do build.
// O arquivo faz parte do artefato e é lido pelo workflow de monitoramento
// para saber qual versão está publicada.
function buildInfo() {
  return {
    name: 'build-info',
    apply: 'build',
    writeBundle(options) {
      const info = {
        name: pkg.name,
        version: pkg.version,
        commit: process.env.GITHUB_SHA ?? 'local',
        builtAt: new Date().toISOString(),
      }
      writeFileSync(resolve(options.dir, 'version.json'), `${JSON.stringify(info, null, 2)}\n`)
    },
  }
}

export default defineConfig({
  // Caminhos relativos: o mesmo artefato funciona no GitHub Pages
  // (/simulafacil/) e no container Docker (/).
  base: './',
  plugins: [react(), buildInfo()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.js'],
    include: ['src/**/*.test.{js,jsx}'],
    reporters: process.env.CI ? ['default', 'junit'] : ['default'],
    outputFile: { junit: './reports/junit.xml' },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov', 'json-summary'],
      reportsDirectory: './coverage',
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/main.jsx', 'src/test/**', 'src/**/*.test.{js,jsx}'],
      // Critério automatizado de qualidade: abaixo destes valores o
      // comando de cobertura falha e o pipeline é interrompido.
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 75,
        statements: 80,
      },
    },
  },
})
