import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { PHONE_LABEL, phoneError } from '../lib/phone';
import { redirectToThankYou, submitLead } from '../lib/submitLead';

const PROJECT_TYPES = [
  'Website Design',
  'Web Development',
  'eCommerce',
  'Mobile App',
  'Digital Marketing',
  'Branding',
  'API Integration',
  'SEO / Audits',
  'Maintenance & Security',
  'ADA & WCAG Compliance',
  'Other',
];

const BUDGETS = [
  'Under $1,000',
  '$1,000 to $5,000',
  '$5,000 to $15,000',
  '$15,000 to $50,000',
  '$50,000+',
  'Not sure yet',
];

const TIMELINES = [
  'ASAP',
  '1 to 2 months',
  '3 to 6 months',
  '6 to 12 months',
  'Flexible',
];

// Maps a ?service= URL param to a pre-selected project type, so links like
// /get-quote/?service=ada-emergency skip straight to the contact step
// instead of leaving the visitor on an unrelated step-1 selection.
const SERVICE_PARAM_MAP: Record<string, string> = {
  'ada-emergency': 'ADA & WCAG Compliance',
  'shopify-audit': 'Shopify accessibility audit',
  'shopify-remediation': 'Shopify accessibility remediation',
  'white-label-audit': 'White-label accessibility audit',
  'agency-partnership': 'Accessibility agency partnership',
  'dedicated-accessibility': 'Dedicated accessibility development',
  'accessibility-monitoring': 'Accessibility monitoring',
};

const inputClass =
  'w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] transition-all';

export default function GetQuoteForm() {
  const [step, setStep] = useState(1);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const startedAt = useRef(Date.now());

  const [projectType, setProjectType] = useState('');
  const [contact, setContact] = useState({ name: '', email: '', phone: '', company: '' });
  const [project, setProject] = useState({ budget: '', timeline: '', description: '' });
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [urgent, setUrgent] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Pre-fill from ?service=<key> so links like /get-quote/?service=ada-emergency
  // land the visitor on the right project type instead of an inert query param.
  useEffect(() => {
    const service = new URLSearchParams(window.location.hash.slice(1)).get('service')
      ?? new URLSearchParams(window.location.search).get('service');
    const mapped = service && Object.hasOwn(SERVICE_PARAM_MAP, service) ? SERVICE_PARAM_MAP[service] : undefined;
    if (mapped) {
      setProjectType(mapped);
      setUrgent(service === 'ada-emergency');
      setStep(2);
    }
  }, []);

  function validateStep(n: number): boolean {
    const errs: Record<string, string> = {};
    if (n === 1 && !projectType) errs.projectType = 'Please select a project type';
    if (n === 2) {
      if (!contact.name.trim() || contact.name.trim().length < 2) errs.name = 'Name must be at least 2 characters';
      if (!contact.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) errs.email = 'Please enter a valid email';
      const phoneMessage = phoneError(contact.phone);
      if (phoneMessage) errs.phone = phoneMessage;
    }
    if (n === 3 && !project.description.trim()) errs.description = 'Project description is required';
    if (n === 4 && !privacyAccepted) errs.privacyAccepted = 'Please confirm that you have read the quote-request privacy notice';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function nextStep() {
    if (!validateStep(step)) return;
    setFieldErrors({});
    setStep((s) => s + 1);
  }

  function prevStep() {
    setFieldErrors({});
    setStep((s) => s - 1);
  }

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    if (honeypot) {
      setStatus('success');
      return;
    }

    if (!validateStep(4)) return;

    if (Date.now() - startedAt.current < 2000) {
      setStatus('error');
      setErrorMsg('Please wait a moment, then submit the form again.');
      return;
    }

    setStatus('submitting');
    try {
      await submitLead('get-quote', {
        _subject: urgent ? `EMERGENCY ADA - Quote request from ${contact.name || 'website'}` : `New Quote Request for ${projectType}`,
        _honey: honeypot,
        _privacyNoticeVersion: 'get-quote-2026-11-23',
        privacyAccepted,
        priority: urgent ? 'Emergency ADA' : 'Standard',
        projectType,
        ...contact,
        ...project,
      });
      redirectToThankYou('get-quote', PROJECT_TYPES.find(s => s === projectType) ?? 'ADA & WCAG Compliance');
    } catch {
      setStatus('error');
      setErrorMsg('Something went wrong. Please try again or contact us directly.');
    }
  }

    if (status === 'success') {
    return (
      <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/10 p-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--bg)]">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-[var(--text)] mb-2">Quote Request Received!</h3>
        <p className="text-sm text-[var(--text-dim)]">
          Thank you! We normally review project details within one business day and will contact you if clarification is needed before preparing the quote.
        </p>
        <button
          onClick={() => { setStatus('idle'); setStep(1); setProjectType(''); setContact({ name: '', email: '', phone: '', company: '' }); setProject({ budget: '', timeline: '', description: '' }); setPrivacyAccepted(false); }}
          className="mt-6 text-sm font-semibold text-[var(--accent)] hover:underline"
        >
          Submit another request
        </button>
      </div>
    );
  }

  const StepIndicator = () => (
    <div className="flex items-center justify-center gap-2 mb-6" role="group" aria-label={`Step ${step} of 4`}>
      {[1, 2, 3, 4].map((n) => (
        <div key={n} className="flex items-center gap-1">
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
              n === step
                ? 'bg-[var(--accent)] text-[var(--bg)]'
                : n < step
                ? 'bg-[var(--accent)]/40 text-[var(--text)]'
                : 'border border-[var(--border)] text-[var(--text-muted)]'
            }`}
            aria-current={n === step ? 'step' : undefined}
          >
            {n < step ? '✓' : n}
          </div>
          {n < 4 && <div className={`w-6 h-0.5 ${n < step ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'}`} />}
        </div>
      ))}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5" aria-describedby={step === 4 ? 'quote-form-privacy-summary' : undefined}>
      <div className="absolute -left-[10000px] h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="gq-website-check">Leave this field empty</label>
        <input
          id="gq-website-check"
          name="website_check"
          type="text"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
          autoComplete="off"
          tabIndex={-1}
        />
      </div>

      {urgent && (
        <div role="status" className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-2.5 text-xs font-semibold text-red-400">
          Flagged as Emergency ADA - we triage these first.
        </div>
      )}
      {step > 1 && !urgent && !PROJECT_TYPES.includes(projectType) && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] p-3 text-sm">
          <span>Service: {projectType}</span>
          <button type="button" className="min-h-11 underline" onClick={() => { setProjectType(''); setStep(1); }}>Change service</button>
        </div>
      )}
      <StepIndicator />

      {step === 1 && (
        <fieldset>
          <legend className="text-base font-semibold text-[var(--text)] mb-4">What type of project?</legend>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {PROJECT_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => { setUrgent(false); setProjectType(type); }}
                aria-pressed={projectType === type}
                className={`rounded-lg border p-3 text-sm font-medium text-center transition-all ${
                  projectType === type
                    ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--text)]'
                    : 'border-[var(--border)] text-[var(--text-dim)] hover:border-[var(--accent)]'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
          {fieldErrors.projectType && (
            <p role="alert" aria-live="polite" className="mt-2 text-xs text-red-400">{fieldErrors.projectType}</p>
          )}
        </fieldset>
      )}

      {step === 2 && (
        <fieldset>
          <legend className="text-base font-semibold text-[var(--text)] mb-4">Your Contact Details</legend>
          <div className="space-y-4">
            <div>
              <label htmlFor="gq-name" className="block text-sm font-medium text-[var(--text)] mb-1.5">
                Name <span aria-hidden="true" className="text-red-400">*</span>
              </label>
              <input
                id="gq-name"
                type="text"
                autoComplete="name"
                value={contact.name}
                onChange={(e) => setContact((p) => ({ ...p, name: e.target.value }))}
                aria-required="true"
                aria-describedby={fieldErrors.name ? 'gq-name-error' : undefined}
                className={inputClass}
                placeholder="Your full name"
              />
              {fieldErrors.name && <p id="gq-name-error" role="alert" aria-live="polite" className="mt-1 text-xs text-red-400">{fieldErrors.name}</p>}
            </div>
            <div>
              <label htmlFor="gq-email" className="block text-sm font-medium text-[var(--text)] mb-1.5">
                Email <span aria-hidden="true" className="text-red-400">*</span>
              </label>
              <input
                id="gq-email"
                type="email"
                autoComplete="email"
                value={contact.email}
                onChange={(e) => setContact((p) => ({ ...p, email: e.target.value }))}
                aria-required="true"
                aria-describedby={fieldErrors.email ? 'gq-email-error' : undefined}
                className={inputClass}
                placeholder="you@example.com"
              />
              {fieldErrors.email && <p id="gq-email-error" role="alert" aria-live="polite" className="mt-1 text-xs text-red-400">{fieldErrors.email}</p>}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="gq-phone" className="block text-sm font-medium text-[var(--text)] mb-1.5">
                  {PHONE_LABEL} <span aria-hidden="true" className="text-red-400">*</span>
                </label>
                <input
                  id="gq-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  aria-required="true"
                  aria-invalid={Boolean(fieldErrors.phone)}
                  value={contact.phone}
                  onChange={(e) => setContact((p) => ({ ...p, phone: e.target.value }))}
                  aria-describedby={fieldErrors.phone ? 'gq-phone-error' : undefined}
                  className={inputClass}
                  placeholder="+1 or +91..."
                />
                {fieldErrors.phone && <p id="gq-phone-error" role="alert" aria-live="polite" className="mt-1 text-xs text-red-400">{fieldErrors.phone}</p>}
              </div>
              <div>
                <label htmlFor="gq-company" className="block text-sm font-medium text-[var(--text)] mb-1.5">Company <span className="text-xs font-normal text-[var(--text-muted)]">(optional)</span></label>
                <input
                  id="gq-company"
                  type="text"
                  autoComplete="organization"
                  value={contact.company}
                  onChange={(e) => setContact((p) => ({ ...p, company: e.target.value }))}
                  className={inputClass}
                  placeholder="Company name"
                />
              </div>
            </div>
          </div>
        </fieldset>
      )}

      {step === 3 && (
        <fieldset>
          <legend className="text-base font-semibold text-[var(--text)] mb-4">Project Details</legend>
          <div className="space-y-4">
            <div>
              <label htmlFor="gq-budget" className="block text-sm font-medium text-[var(--text)] mb-1.5">Budget Range <span className="text-xs font-normal text-[var(--text-muted)]">(optional)</span></label>
              <select id="gq-budget" value={project.budget} onChange={(e) => setProject((p) => ({ ...p, budget: e.target.value }))} className={inputClass}>
                <option value="">Select budget range</option>
                {BUDGETS.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="gq-timeline" className="block text-sm font-medium text-[var(--text)] mb-1.5">Timeline <span className="text-xs font-normal text-[var(--text-muted)]">(optional)</span></label>
              <select id="gq-timeline" value={project.timeline} onChange={(e) => setProject((p) => ({ ...p, timeline: e.target.value }))} className={inputClass}>
                <option value="">Select timeline</option>
                {TIMELINES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="gq-description" className="block text-sm font-medium text-[var(--text)] mb-1.5">
                Project Description <span aria-hidden="true" className="text-red-400">*</span>
              </label>
              <textarea
                id="gq-description"
                rows={4}
                value={project.description}
                onChange={(e) => setProject((p) => ({ ...p, description: e.target.value }))}
                aria-required="true"
                aria-describedby={fieldErrors.description ? 'gq-desc-help gq-desc-error' : 'gq-desc-help'}
                className={inputClass}
                placeholder="Describe your project goals, features needed..."
              />
              <p id="gq-desc-help" className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                Please describe business requirements only. Do not include passwords, payment details, health information or other sensitive personal data.
              </p>
              {fieldErrors.description && <p id="gq-desc-error" role="alert" aria-live="polite" className="mt-1 text-xs text-red-400">{fieldErrors.description}</p>}
            </div>
          </div>
        </fieldset>
      )}

      {step === 4 && (
        <fieldset>
          <legend className="text-base font-semibold text-[var(--text)] mb-4">Privacy &amp; Submission</legend>
          <div id="quote-form-privacy-summary" className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/70 p-4">
            <p className="text-sm font-semibold text-[var(--text)]">How we use your quote request</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-dim)]">
              We use these details only to assess your requirements, prepare or discuss a quote, and follow up about this request. The submission is stored in our private hosting area and may be sent through Brevo for the notification. Submissions pass automated spam checks, which may include Cloudflare Turnstile. An unconverted quote request is retained for up to 12 months. We do not add you to marketing lists from this form.
            </p>
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              Read our <a href="/privacy-policy/" className="font-semibold text-[var(--accent)] underline underline-offset-2">Privacy Policy</a>
              {' '}or email <a href="mailto:privacy@elan-tech.net" className="font-semibold text-[var(--accent)] underline underline-offset-2">privacy@elan-tech.net</a> to exercise your data rights.
            </p>
          </div>

          <label htmlFor="gq-privacy" className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--border)] p-3.5 transition-colors hover:bg-[var(--bg)]">
            <input
              id="gq-privacy"
              type="checkbox"
              checked={privacyAccepted}
              onChange={(event) => setPrivacyAccepted(event.target.checked)}
              aria-required="true"
              aria-describedby={fieldErrors.privacyAccepted ? 'gq-privacy-error' : 'quote-form-privacy-summary'}
              className="mt-0.5 h-5 w-5 flex-none rounded border-[var(--border)] accent-[var(--accent)]"
            />
            <span className="text-sm leading-relaxed text-[var(--text-dim)]">
              I have read the quote-request privacy notice and agree that eLan Technology may use my details to assess and respond to this request.
              <span aria-hidden="true" className="text-red-400"> *</span>
            </span>
          </label>
          {fieldErrors.privacyAccepted && (
            <p id="gq-privacy-error" role="alert" aria-live="polite" className="mt-1.5 text-xs text-red-400">
              {fieldErrors.privacyAccepted}
            </p>
          )}

          {status === 'error' && (
            <p role="alert" aria-live="polite" className="mt-3 text-xs text-red-400 bg-red-400/10 p-3 rounded-xl border border-red-400/20">
              {errorMsg}
            </p>
          )}
        </fieldset>
      )}

      <div className="flex gap-3 pt-2">
        {step > 1 && (
          <button type="button" onClick={prevStep} className="flex-1 rounded-lg border border-[var(--border)] py-2.5 text-sm font-semibold text-[var(--text)] hover:bg-white/5 transition-all">
            Back
          </button>
        )}
        {step < 4 ? (
          <button type="button" onClick={nextStep} className="flex-1 rounded-lg bg-[var(--accent)] py-2.5 text-sm font-semibold text-[var(--bg)] hover:opacity-90 transition-all">
            Next
          </button>
        ) : (
          <button
            type="submit"
            disabled={status === 'submitting'}
            className="flex-1 rounded-lg bg-[var(--accent)] py-2.5 text-sm font-semibold text-[var(--bg)] hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
          >
            {status === 'submitting' ? (
              <>
                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Submitting...
              </>
            ) : (
              'Submit Quote Request'
            )}
          </button>
        )}
      </div>
    </form>
  );
}
