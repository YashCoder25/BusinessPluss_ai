import { existsSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const backend = resolve(root, 'backend')
const venvPython = resolve(
  backend,
  process.platform === 'win32' ? '.venv/Scripts/python.exe' : '.venv/bin/python',
)
const python = existsSync(venvPython)
  ? venvPython
  : process.platform === 'win32' ? 'python' : 'python3'

const server = spawn(
  python,
  ['-m', 'uvicorn', 'app.main:app', '--reload', '--port', '8000'],
  { cwd: backend, stdio: 'inherit' },
)

server.on('error', (error) => {
  console.error(`Could not start the backend with ${python}: ${error.message}`)
  process.exitCode = 1
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.kill(signal))
}

server.on('exit', (code) => {
  process.exitCode = code ?? 1
})
