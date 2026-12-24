#!/usr/bin/env node
/**
 * Thin wrapper around `playwright test` so CI and local devs share one entry point.
 * Extend this (not the raw `playwright test` call) when a project needs extra modes,
 * e.g. pointing BASE_URL at a staging deploy instead of the local webServer.
 */
import { spawnSync } from 'node:child_process'

const extraArgs = process.argv.slice(2)

const result = spawnSync('npx', ['playwright', 'test', ...extraArgs], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
})

process.exit(result.status ?? 1)
