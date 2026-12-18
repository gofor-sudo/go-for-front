'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { services } from '@/src/data/services';
import { airports } from '@/src/data/airports';

type FormState = 'idle' | 'sending' | 'sent' | 'fallback' | 'error';

function mailDraft(data: FormData) {
  const fields: [string, string][] = [
    ['Name', String(data.get('name') || '')],
    ['Company', String(data.get('company') || '')],
    ['Email', String(data.get('email') || '')],
    ['Phone', String(data.get('phone') || '')],
    ['Aircraft manufacturer', String(data.get('manufacturer') || '')],
    ['Aircraft model', String(data.get('model') || '')],
    ['Aircraft registration', String(data.get('registration') || '')],
    ['Requested service', String(data.get('service') || '')],
    ['Airport / service location', String(data.get('locationLabel') || data.get('otherLocation') || '')],
    ['Preferred service date', String(data.get('preferredDate') || '')],
    ['Additional details', String(data.get('details') || '')],
  ];
  const body = fields.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`).join('\n');
  return `mailto:Goforaircraft@gmail.com?subject=${encodeURIComponent('GOFOR quote request')}&body=${encodeURIComponent(body)}`;
}

export function QuoteForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const submitting = useRef(false);
  const idempotencyKey = useRef<string | null>(null);
  const [state, setState] = useState<FormState>('idle');
  const [message, setMessage] = useState('');
  const [draft, setDraft] = useState('');
  const [airportCode, setAirportCode] = useState('');

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = formRef.current;
    if (!form || submitting.current) return;
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const requestKey = idempotencyKey.current || crypto.randomUUID();
    idempotencyKey.current = requestKey;
    const selected = airports.find(airport => airport.code === airportCode);
    data.set('locationLabel', selected?.label || '');
    submitting.current = true;
    setState('sending');
    setMessage('Sending your request securely…');
    setDraft('');

    const payload = Object.fromEntries(data.entries());
    try {
      const response = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'idempotency-key': requestKey },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        setState('error');
        setMessage(result.error || 'We could not deliver your request. Please try the email option below.');
        setDraft(mailDraft(data));
      } else if (result.delivery === 'unconfigured') {
        setState('fallback');
        setMessage('Online email delivery is not configured yet. Your information has not been emailed or stored. Use the prepared email draft below to send your request directly to GOFOR.');
        setDraft(mailDraft(data));
      } else if (result.delivery === 'provider-accepted') {
        setState('sent');
        setMessage('GOFOR’s email provider accepted your request for delivery. This does not confirm arrival in GOFOR’s inbox. Please contact GOFOR directly if your request is time-sensitive.');
      }
    } catch {
      setState('error');
      setMessage('We could not reach the quote service. Your information has not been confirmed as delivered. Use the prepared email draft below or contact GOFOR directly.');
      setDraft(mailDraft(data));
    } finally {
      submitting.current = false;
    }
  }

  return <form ref={formRef} className="form quote-form" onSubmit={submit} onChange={() => { idempotencyKey.current = null; }} noValidate>
    <div className="quote-intro"><span>Quote details</span><small>Fields marked * are required</small></div>
    <fieldset className="quote-group">
      <legend>Contact details</legend>
      <div className="field"><label htmlFor="quote-name">Name *</label><input id="quote-name" name="name" autoComplete="name" required maxLength={120} /></div>
      <div className="field"><label htmlFor="quote-company">Company <span className="optional">Optional</span></label><input id="quote-company" name="company" autoComplete="organization" maxLength={160} /></div>
      <div className="field"><label htmlFor="quote-email">Email *</label><input id="quote-email" name="email" type="email" autoComplete="email" required maxLength={254} /></div>
      <div className="field"><label htmlFor="quote-phone">Phone <span className="optional">Optional</span></label><input id="quote-phone" name="phone" type="tel" autoComplete="tel" maxLength={80} /></div>
    </fieldset>
    <fieldset className="quote-group">
      <legend>Aircraft</legend>
      <div className="field"><label htmlFor="quote-manufacturer">Aircraft manufacturer *</label><input id="quote-manufacturer" name="manufacturer" autoComplete="off" placeholder="e.g., Cessna, Gulfstream" required maxLength={100} /></div>
      <div className="field"><label htmlFor="quote-model">Aircraft model *</label><input id="quote-model" name="model" autoComplete="off" placeholder="Model or series" required maxLength={100} /></div>
      <div className="field"><label htmlFor="quote-registration">Aircraft registration <span className="optional">Optional</span></label><input id="quote-registration" name="registration" autoComplete="off" maxLength={24} /></div>
    </fieldset>
    <fieldset className="quote-group">
      <legend>Service request</legend>
      <div className="field"><label htmlFor="quote-service">Requested service *</label><select id="quote-service" name="service" required defaultValue=""><option value="" disabled>Select a GOFOR service</option>{services.map(service => <option key={service.slug} value={service.title}>{service.title}</option>)}</select></div>
      <div className="field"><label htmlFor="quote-airport">Requested airport *</label><select id="quote-airport" name="airportCode" value={airportCode} onChange={event => setAirportCode(event.target.value)} required><option value="" disabled>Select airport or other location</option>{airports.map(airport => <option key={airport.code} value={airport.code}>{airport.label}</option>)}<option value="other">Other airport or service location</option></select><small className="field-note">Requested locations are reviewed case by case; this list does not confirm airport access or service availability.</small></div>
      {airportCode === 'other' && <div className="field full"><label htmlFor="quote-other-location">Airport identifier or service location *</label><input id="quote-other-location" name="otherLocation" autoComplete="off" required maxLength={180} /></div>}
      <div className="field"><label htmlFor="quote-date">Preferred service date <span className="optional">Optional</span></label><input id="quote-date" name="preferredDate" type="date" /></div>
      <div className="field full"><label htmlFor="quote-details">Additional details <span className="optional">Optional</span></label><textarea id="quote-details" name="details" maxLength={4000} placeholder="Share any details that will help us understand your request." /></div>
    </fieldset>
    <div className="quote-trap" aria-hidden="true"><label htmlFor="quote-website">Leave this field empty</label><input id="quote-website" name="website" tabIndex={-1} autoComplete="off" /></div>
    <div className="field full quote-submit"><button className="button primary" type="submit" disabled={state === 'sending' || state === 'sent'}>{state === 'sending' ? 'Sending Request…' : state === 'sent' ? 'Request Accepted' : 'Send Quote Request'}</button>
      {message && <p className={`quote-message ${state}`} role={state === 'error' ? 'alert' : 'status'} aria-live="polite">{message}</p>}
      {draft && <a className="button quote-draft" href={draft}>Open prepared email draft</a>}
      <small className="field-note">Your request is used to respond to this inquiry. The website does not retain submissions. <Link href="/privacy">Read the Privacy Notice</Link>.</small>
    </div>
  </form>;
}
