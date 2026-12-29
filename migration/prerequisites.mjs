import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
const mock = ['dist-mock/index.html', 'Execute npm run build:mock em migration/.']
const requirements = {
  legacy: ['../node_modules/jsdom/package.json', 'Execute npm ci na raiz do repositório.'],
  auth: mock,
  private: mock,
  homolog: [
    'test-results/preview.json',
    'Em migration/, execute npm run build e depois node preview-package.mjs create.',
  ],
}
const task = process.argv[2]
const [file, instruction] = requirements[task]
const external = task === 'homolog' && process.env.E027_PACKAGE
if (!existsSync(external ? resolve(external, file) : new URL(file, import.meta.url))) {
  if (external) {
    console.error('Confira E027_PACKAGE e o manifesto test-results/preview.json da cópia recebida.')
    process.exitCode = 1
  } else {
    console.error('Antes de test:' + task + ' — ' + instruction)
    process.exitCode = 1
  }
}
