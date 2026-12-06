import Link from 'next/link';

type Props = { state: 'connected' | 'disconnected'; total: number | null; today: number | null };

// The signature figure: the whole persistence path on one canvas. Each stage is a link to the page that shows it.
export function Pipeline({ state, total, today }: Props) {
  const ok = state === 'connected';
  const dbColor = ok ? '#36D6A0' : '#E46D76';
  const stages = [
    { x: 16, label: 'BROWSER', sub: 'You type and click', href: '/records/new', c: '#45A7E8', nm: 'Create Record', path: 'forms and tables' },
    { x: 216, label: 'SERVER API', sub: 'Checks your input', href: '/docs', c: '#45A7E8', nm: 'Documentation', path: 'rate limit, size cap' },
    { x: 416, label: 'QUERY LAYER', sub: 'Safe SQL queries', href: '/docs', c: '#E9B85C', nm: 'Documentation', path: 'Drizzle ORM' },
    { x: 616, label: 'POSTGRESQL', sub: ok ? `${total ?? 0} records · ${today ?? 0} today` : 'unreachable', href: '/status', c: dbColor, nm: 'System Status', path: '' },
  ];
  return (
    <figure className="card rise p-4 sm:p-6 overflow-hidden" aria-label="DataDeck data path">
      <figcaption className="kicker mb-3">The data path, live</figcaption>
      <svg viewBox="0 0 800 170" className="w-full h-auto hidden sm:block" role="group" aria-label={`Browser to route handler to Drizzle to PostgreSQL. Database is ${state}, ${total ?? 0} records.`}>
        {stages.slice(0, 3).map((s, i) => (
          <g key={i}><line x1={s.x + 168} y1="85" x2={stages[i + 1].x - 10} y2="85" stroke="#3C5068" strokeWidth="2" strokeDasharray="5 5" />
            <polygon points={`${stages[i + 1].x - 2},85 ${stages[i + 1].x - 11},80 ${stages[i + 1].x - 11},90`} fill="#3C5068" /></g>
        ))}
        {stages.map((s, i) => (
          <a key={s.label} href={s.href} aria-label={`${s.label}: ${s.sub}. Open ${s.nm}`}>
            <rect x={s.x} y="30" width="168" height="110" rx="10" fill="#1B2632" stroke={s.c} strokeWidth={i === 3 ? 2.5 : 1.5} />
            <text x={s.x + 16} y="62" fill={s.c} fontSize="13" fontWeight="700" letterSpacing="1.2" fontFamily="ui-monospace,monospace">{String(i + 1).padStart(2, '0')} {s.label}</text>
            <text x={s.x + 16} y="92" fill="#E6EDF3" fontSize="14.5">{s.sub}</text>
            {i === 3
              ? <g><circle cx={s.x + 24} cy="118" r="7" fill={dbColor} />{ok && <circle className="pulse" cx={s.x + 24} cy="118" r="7" fill="none" stroke={dbColor} strokeWidth="2" />}<text x={s.x + 40} y="123" fill={dbColor} fontSize="14" fontWeight="700">{ok ? 'CONNECTED' : 'DISCONNECTED'}</text></g>
              : <text x={s.x + 16} y="124" fill="#93A4B5" fontSize="13" fontFamily="ui-monospace,monospace">{s.path}</text>}
          </a>
        ))}
      </svg>
      <ol className="sm:hidden grid gap-2" aria-label="Data path stages">
        {stages.map((s, i) => (
          <li key={s.label}><Link href={s.href} className="flex items-center gap-3 min-h-14 px-3 rounded-lg border no-underline bg-elev" style={{ borderColor: s.c }}>
            <span className="mono" style={{ color: s.c }}>{String(i + 1).padStart(2, '0')}</span>
            <span><b className="block text-[14px] tracking-wide">{s.label}</b><span className="text-muted text-[14px]">{s.sub}</span></span>
          </Link></li>
        ))}
      </ol>
      <p className="text-muted text-[14px] mt-3">Every number here is read from PostgreSQL when the page loads. If the database is down, this figure says so.</p>
    </figure>
  );
}
