const COMMAND_LIMIT = 60

type Json = Record<string, unknown>

const object = (v: unknown): Json | null => (typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as Json) : null)
const str = (v: unknown): string => (typeof v === 'string' ? v : '')

const basename = (path: string): string => path.split('/').pop() ?? path

const describe = (name: string, input: Json): string => {
  switch (name) {
    case 'Read':
      return `Read ${basename(str(input.file_path))}`
    case 'Edit':
    case 'Write':
      return `${name} ${str(input.file_path)}`
    case 'Bash': {
      const first = str(input.command).split('\n')[0] ?? ''
      return `Bash: ${first.length > COMMAND_LIMIT ? `${first.slice(0, COMMAND_LIMIT)}…` : first}`
    }
    case 'Grep':
      return `Grep "${str(input.pattern)}"`
    default:
      return name
  }
}

const stepsOf = (line: string): string[] => {
  let entry: unknown
  try {
    entry = JSON.parse(line)
  } catch {
    return []
  }
  const content = object(object(entry)?.message)?.content
  if (object(entry)?.type !== 'assistant' || !Array.isArray(content)) return []
  return content.flatMap((block) => {
    const b = object(block)
    return b?.type === 'tool_use' ? [describe(str(b.name), object(b.input) ?? {})] : []
  })
}

// A tail read with `tail -c` starts mid-line; that line fails JSON.parse and is dropped here.
export function transcriptSteps(jsonl: string, limit = 15): string[] {
  return jsonl.split('\n').flatMap(stepsOf).slice(-limit)
}
