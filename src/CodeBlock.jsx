import { Check, Copy, FileCode2, Terminal } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

const tokens =
  /("""[^"]*"""|"[^"]*"|'[^']*'|#.*|\b(?:from|import|def|for|in|if|else|return|with|as|class|assert|True|False|None)\b|\b[A-Z]\w*|\b\d+(?:\.\d+)?\b|\b\w+(?=\())/g
function Python({ line }) {
  return line.split(tokens).map((part, i) => {
    if (!(i % 2)) return part
    const style = /^["']/.test(part)
      ? 'string'
      : part.startsWith('#')
        ? 'comment'
        : /^[0-9]/.test(part)
          ? 'number'
          : /^[A-Z]/.test(part)
            ? 'type'
            : 'keyword'
    return (
      <span className={style} key={i}>
        {part}
      </span>
    )
  })
}

export function CodeBlock({ code, language = 'python', title, numbered = false }) {
  const [status, setStatus] = useState('Copy')
  const pre = useRef(null)
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setStatus('Copied')
    } catch {
      window.getSelection().selectAllChildren(pre.current)
      setStatus('Select and copy')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus('Copy'), 2200)
  }
  const lines = code.split('\n')
  const python = language === 'python'
  const Icon = python ? FileCode2 : Terminal
  return (
    <div className="code-block">
      <div className="code-header flex items-center justify-between gap-3">
        <span className="flex items-center gap-2">
          <Icon size={16} />
          {title || (python ? 'Python' : 'Shell')}
        </span>
        <button type="button" className="flex items-center gap-2" onClick={copy} aria-live="polite">
          {status === 'Copied' ? <Check size={15} /> : <Copy size={15} />}
          {status}
        </button>
      </div>
      <pre tabIndex={0} ref={pre} className={numbered ? 'numbered' : ''}>
        <code>
          {lines.map((line, i) => (
            <span className="code-line" key={i}>
              {python ? <Python line={line} /> : line}
              {i < lines.length - 1 ? '\n' : ''}
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
}
