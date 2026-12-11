'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { Cover } from './Cover';

export type GuideCard = { slug: string; title: string; description: string; category: string; date: string; minutes: number; photo?: { src: string; alt: string } };

export function BlogExplorer({ posts }: { posts: GuideCard[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const categories = Array.from(new Set(posts.map(p => p.category)));
  const q = query.trim().toLocaleLowerCase();
  const visible = posts.filter(p => (!category || p.category === category) && `${p.title} ${p.description} ${p.category}`.toLocaleLowerCase().includes(q));
  const pill = (active: boolean) => `inline-flex min-h-11 items-center rounded-lg px-3.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${active ? 'bg-brand-600 text-white' : 'bg-ink-50 text-ink-700 hover:bg-ink-100'}`;
  return <section aria-label="Guides">
    <div className="mb-8 flex flex-col gap-5 border-y border-ink-200 py-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
        {['', ...categories].map(c => <button type="button" key={c || 'all'} aria-pressed={category === c} onClick={() => setCategory(c)} className={pill(category === c)}>{c || 'All'}</button>)}
      </div>
      <label className="flex min-h-12 items-center gap-2 rounded-xl bg-white px-4 ring-1 ring-inset ring-ink-100 focus-within:ring-2 focus-within:ring-brand-600 sm:max-w-md">
        <Search size={18} className="text-ink-500" aria-hidden="true" /><span className="sr-only">Search guides</span>
        <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search guides…" className="w-full min-w-0 bg-transparent text-sm text-ink-900 outline-none placeholder:text-ink-500" />
      </label>
    </div>
    <p aria-live="polite" className="mb-5 text-sm text-ink-500">{visible.length} {visible.length === 1 ? 'guide' : 'guides'}</p>
    <div className="grid gap-x-8 gap-y-8 md:grid-cols-2">
      {visible.map((p, i) => <Link key={p.slug} href={`/blog/${p.slug}`} className="group flex flex-col overflow-hidden rounded-2xl border border-ink-200 bg-white transition-colors hover:border-brand-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600">
        <Cover photo={p.photo} label={p.category} index={i} sizes="(max-width: 767px) 100vw, 50vw" className="aspect-[2/1] rounded-none" />
        <div className="flex flex-1 flex-col px-5 pb-6 pt-5 sm:px-7 sm:pb-7">
          <p className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-ink-500"><span className="text-brand-700">{p.category}</span><span aria-hidden="true">·</span>{p.minutes} min read</p>
          <h3 className="text-[23px] font-semibold leading-[1.35] tracking-tight text-ink-900 group-hover:text-brand-700">{p.title}</h3>
          <p className="mt-3 text-base leading-7 text-ink-600">{p.description}</p>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6 text-sm">
            <span className="font-semibold text-brand-800">Read guide <span aria-hidden="true">→</span></span>
            <time dateTime={p.date} className="text-xs text-ink-500">{new Date(`${p.date}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}</time>
          </div>
        </div>
      </Link>)}
    </div>
    {!visible.length && <div className="rounded-2xl bg-white py-12 text-center ring-1 ring-ink-100">
      <p className="text-ink-700">No guides match your search.</p>
      <button type="button" className="mt-4 font-semibold text-brand-700" onClick={() => { setQuery(''); setCategory(''); }}>Show all guides</button>
    </div>}
  </section>;
}
