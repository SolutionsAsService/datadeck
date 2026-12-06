// Small, dependency-free JSON viewer with token colours. Values come from the database, so everything is rendered as text nodes (never HTML).
const tok = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false)\b|\bnull\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;

export function JsonView({ value }: { value: unknown }) {
  const text = JSON.stringify(value, null, 2);
  const parts: React.ReactNode[] = []; let last = 0; let m: RegExpExecArray | null; let i = 0;
  while ((m = tok.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const cls = m[1] ? (m[2] ? 'text-accent2' : 'text-accent') : m[3] ? 'text-warn' : m[4] ? 'text-warn' : 'text-muted';
    parts.push(<span key={i++} className={cls}>{m[1] ? m[1] : m[0]}</span>);
    if (m[2]) parts.push(m[2]);
    last = m.index + m[0].length;
  }
  parts.push(text.slice(last));
  tok.lastIndex = 0;
  return <pre className="mono bg-bg2 border border-line rounded-lg p-4 overflow-x-auto whitespace-pre-wrap break-words">{parts}</pre>;
}
