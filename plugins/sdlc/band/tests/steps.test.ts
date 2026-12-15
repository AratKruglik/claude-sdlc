import { describe, expect, test } from 'claude-code/testing'

import { transcriptSteps } from '../steps'

const tool = (name: string, input: Record<string, unknown>) =>
  JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', name, input }] } })

const lines = (...entries: string[]) => entries.join('\n')

describe('transcriptSteps', () => {
  test('Read shows the file basename', () => {
    expect(transcriptSteps(tool('Read', { file_path: '/app/Http/UserController.php' }))).toEqual(['Read UserController.php'])
  })

  test('Bash shows the first line of the command, cut to 60 chars', () => {
    expect(transcriptSteps(tool('Bash', { command: 'php artisan test\n--filter=x' }))).toEqual(['Bash: php artisan test'])
    const long = 'a'.repeat(80)
    expect(transcriptSteps(tool('Bash', { command: long }))).toEqual([`Bash: ${'a'.repeat(60)}…`])
    expect(transcriptSteps(tool('Bash', { command: 'a'.repeat(60) }))).toEqual([`Bash: ${'a'.repeat(60)}`])
  })

  test('Edit and Write show the path as given', () => {
    expect(transcriptSteps(lines(tool('Edit', { file_path: 'app/Models/User.php' }), tool('Write', { file_path: 'a/b.ts' })))).toEqual([
      'Edit app/Models/User.php',
      'Write a/b.ts',
    ])
  })

  test('Grep shows the quoted pattern; other tools show their name', () => {
    expect(transcriptSteps(lines(tool('Grep', { pattern: 'foo.*bar' }), tool('Glob', { pattern: '**/*.ts' })))).toEqual(['Grep "foo.*bar"', 'Glob'])
  })

  test('a partial first line is skipped, and the last limit steps come back oldest first', () => {
    const jsonl = lines('ir_path":"/x/cut.php"}}]}}', tool('Read', { file_path: '/a' }), tool('Read', { file_path: '/b' }), tool('Read', { file_path: '/c' }))
    expect(transcriptSteps(jsonl, 2)).toEqual(['Read b', 'Read c'])
    expect(transcriptSteps(jsonl)).toEqual(['Read a', 'Read b', 'Read c'])
  })

  test('a complete first line is kept when it parses', () => {
    expect(transcriptSteps(tool('Read', { file_path: '/a' }))).toEqual(['Read a'])
  })

  test('user rows, text blocks and garbage lines yield nothing', () => {
    const text = JSON.stringify({ type: 'assistant', message: { content: [{ type: 'text', text: 'hi' }] } })
    const user = JSON.stringify({ type: 'user', message: { content: [{ type: 'tool_result' }] } })
    expect(transcriptSteps(lines(text, user, 'not json', ''))).toEqual([])
  })
})
