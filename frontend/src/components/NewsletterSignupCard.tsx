import { useState } from 'react';
import type { FormEvent } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

type SubmissionState = 'idle' | 'submitting' | 'success' | 'error';

export default function NewsletterSignupCard() {
  const [email, setEmail] = useState('');
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [status, setStatus] = useState<SubmissionState>('idle');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('submitting');

    try {
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/newsletter/subscribe`, {
        email,
        marketing_consent: marketingConsent,
      });
      setStatus('success');
      setEmail('');
      setMarketingConsent(false);
    } catch {
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <aside
        aria-labelledby="newsletter-signup-title"
        className="mx-auto my-10 max-w-3xl rounded-2xl border border-[var(--blue)] bg-white px-5 py-4 shadow-sm sm:px-6"
      >
        <h2
          id="newsletter-signup-title"
          className="font-display text-lg font-bold leading-snug text-[var(--charcoal)]"
        >
          You've successfully subscribed to MouseDays emails!
        </h2>
      </aside>
    );
  }

  return (
    <aside aria-labelledby="newsletter-signup-title" className="mx-auto my-10 max-w-3xl rounded-2xl border border-[var(--blue)] bg-white px-5 py-4 shadow-sm sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        <div className="min-w-0">
          <h2
            id="newsletter-signup-title"
            className="font-display text-lg font-bold leading-snug text-[var(--charcoal)]"
          >
            A little Disney magic in your inbox ✨
          </h2>
          <p className="mt-1 text-sm leading-5">
            Sign up for emails from MouseDays featuring planning guides,
            crowd calendar updates, and helpful vacation tips.
            <br/>
            Read our{' '}
            <Link
              to="/privacy-policy"
              className="font-semibold underline underline-offset-2 hover:text-[var(--rust)]"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </div>


        <form onSubmit={handleSubmit} className="flex w-full shrink-0 flex-col gap-2 sm:w-auto" aria-describedby="newsletter-signup-status">
          <label className="sr-only" htmlFor="newsletter-signup-email">Email address</label>
          <div className="flex gap-2">
            <input
              id="newsletter-signup-email"
              type="email"
              name="email"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => { setEmail(event.target.value); setStatus('idle'); }}
              placeholder="Your email address"
              className="min-w-0 flex-1 rounded-lg border border-[var(--charcoal)] bg-white px-3 py-2 text-sm text-[var(--charcoal)] outline-none transition focus:border-[var(--sunset)] sm:w-52 sm:flex-none"
            />
            <button
              type="submit"
              disabled={status === 'submitting'}
              className="shrink-0 rounded-lg bg-[var(--charcoal)] px-4 py-2 text-sm font-semibold text-[var(--snow)] transition hover:bg-[var(--dblue)] disabled:cursor-wait disabled:opacity-60"
            >
              {status === 'submitting' ? 'Sending…' : 'Subscribe'}
            </button>
          </div>
          <label htmlFor="newsletter-marketing-consent" className="flex max-w-sm items-start gap-2 text-xs leading-4 text-[var(--charcoal)]">
            <input
              id="newsletter-marketing-consent"
              name="marketing_consent"
              type="checkbox"
              required
              checked={marketingConsent}
              onChange={(event) => { setMarketingConsent(event.target.checked); setStatus('idle'); }}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--charcoal)]"
            />
            <span>I agree to receive occasional marketing emails from MouseDays. I can unsubscribe at any time.</span>
          </label>
        </form>
      </div>

      <p id="newsletter-signup-status" aria-live="polite" className={`mt-2 text-xs ${status === 'error' ? 'text-[var(--rust)]' : 'text-[var(--dblue)]'}`}>
        {status === 'error' && 'We couldn’t subscribe you just now. Please try again.'}
      </p>
    </aside>
  );
}
