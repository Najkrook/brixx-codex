import Link from 'next/link'
export default function NotFound() { return <main className="not-found"><div><h1>Sidan kunde inte hittas.</h1><p>Länken kan vara gammal eller sidan ha flyttats.</p><Link className="button button--gold" href="/">Till startsidan</Link></div></main> }
