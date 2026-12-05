import Link from 'next/link';
export default function NotFound() { return (<div className="card p-8 text-center"><h1 className="text-2xl font-extrabold">Record not found</h1><p className="text-muted mt-1">It may have been deleted. This is a shared demo.</p><Link href="/records" className="btn mt-4">Back to Data Explorer</Link></div>); }
