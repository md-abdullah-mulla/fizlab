import { useMemo } from 'react'
import katex from 'katex'

export function KatexView({ latex, display = true }: { latex: string; display?: boolean }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex || '\\,', {
        throwOnError: false,
        displayMode: display,
        output: 'html',
      })
    } catch {
      return latex
    }
  }, [latex, display])
  return <div className="katex-box" dangerouslySetInnerHTML={{ __html: html }} />
}
