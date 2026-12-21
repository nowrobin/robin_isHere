'use client';

import { useState } from 'react';
import type { SiteContent } from '@/content/site';

type State = 'idle' | 'sending' | 'ok' | 'fail' | 'limited';

/** /api/send-email 로 보내는 문의 폼. hp_extra 는 봇을 거르는 허니팟이다(자동완성이 채우지 않는 이름). */
export default function ContactForm({ t }: { t: SiteContent['contact']['form'] }) {
  const [state, setState] = useState<State>('idle');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState('sending');
    try {
      const res = await fetch('/api/send-email', { method: 'POST', body: new FormData(form) });
      if (res.ok) {
        setState('ok');
        form.reset();
      } else {
        setState(res.status === 429 ? 'limited' : 'fail');
      }
    } catch {
      setState('fail');
    }
  }

  const field =
    'w-full border-0 border-b border-paper/25 bg-transparent py-3 text-paper placeholder:text-paper/55 focus:border-signal focus:outline-none focus:ring-0';

  return (
    <form onSubmit={onSubmit} className="grid gap-6" noValidate={false}>
      <div className="grid gap-6 md:grid-cols-3">
        <label className="grid gap-1">
          <span className="label text-paper/60">{t.name}</span>
          <input name="name" required maxLength={100} autoComplete="name" className={field} />
        </label>
        <label className="grid gap-1">
          <span className="label text-paper/60">{t.email}</span>
          <input name="email" type="email" required maxLength={254} autoComplete="email" className={field} />
        </label>
        <label className="grid gap-1">
          <span className="label text-paper/60">{t.phone}</span>
          <input
            name="phone"
            type="tel"
            required
            maxLength={30}
            pattern="[0-9+\-\s()]+"
            autoComplete="tel"
            className={field}
          />
        </label>
      </div>
      <label className="grid gap-1">
        <span className="label text-paper/60">{t.message}</span>
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={5000}
          rows={4}
          placeholder={t.messagePlaceholder}
          className={`${field} resize-none`}
        />
      </label>
      {/* 허니팟 — 사람에게는 보이지 않는다 */}
      <input name="hp_extra" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      <div className="flex flex-wrap items-center gap-6">
        <button
          type="submit"
          disabled={state === 'sending'}
          data-cursor="↗"
          className="label rounded-full bg-paper px-7 py-4 text-ink transition-colors hover:bg-signal hover:text-paper disabled:opacity-50"
        >
          {state === 'sending' ? t.sending : t.send} →
        </button>
        <p role="status" aria-live="polite" className="text-sm text-paper/75">
          {state === 'ok' && t.success}
          {state === 'fail' && t.fail}
          {state === 'limited' && t.tooMany}
        </p>
      </div>
    </form>
  );
}
