import { useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { copy } from '../../content/estimateYourProject';
import { useLeadForm } from '../../hooks/useLeadForm';
import { validateName, validatePhone } from '../../services/validation';
import { FieldErrorText } from '../forms/FieldErrorText';
import { HoneypotField } from '../forms/HoneypotField';
import type { EstimateResult } from '../../types/estimator';
import styles from './Estimator.module.css';

/** Step after the result: "Request a Detailed Quotation" (spec 3.6) - reuses the site's existing CRM lead pipeline (leadService.ts/useLeadForm.ts), never a separate inquiry system. Fully optional: the estimator is already complete without this step. */
export function QuotationRequestStep({ result, onBack }: { result: EstimateResult; onBack: () => void }) {
  const { language } = useLanguage();
  const c = copy[language];
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [details, setDetails] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const { errors, status, done, onSubmit, clearError } = useLeadForm({
    fieldIds: { name: 'eq_name', phone: 'eq_phone' },
    validate: () => ({ name: validateName(name), phone: validatePhone(phone) }),
    build: () => ({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      segment: 'calc',
      governorate: location.trim() || undefined,
      message: details.trim() || undefined,
      source: 'estimator_form',
      calculator: {
        category: result.category,
        systemSizeKwp: result.systemCapacityKwp ?? 0,
        indicativePriceEgp: result.estimatedTotalPriceInclVatEgp ?? 0,
      },
      honeypot,
    }),
  });

  const submitting = status === 'submitting';
  const locked = submitting || done;

  return (
    <form className={styles.quoteForm} noValidate onSubmit={onSubmit} aria-busy={submitting}>
      <h2 className={styles.stepHeading}>{c.requestTitle}</h2>
      <p className="hint">{c.requestLead}</p>
      <HoneypotField value={honeypot} onChange={setHoneypot} />

      <div className="field">
        <label htmlFor="eq_name">{c.nameLabel}</label>
        <input
          id="eq_name"
          type="text"
          required
          autoComplete="name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            clearError('name');
          }}
          disabled={locked}
          aria-invalid={Boolean(errors.name)}
        />
        <FieldErrorText id="eq_name_e" field="name" error={errors.name} />
      </div>

      <div className="field">
        <label htmlFor="eq_phone">{c.phoneLabel}</label>
        <input
          id="eq_phone"
          type="tel"
          required
          dir="ltr"
          autoComplete="tel"
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value);
            clearError('phone');
          }}
          disabled={locked}
          aria-invalid={Boolean(errors.phone)}
        />
        <FieldErrorText id="eq_phone_e" field="phone" error={errors.phone} />
      </div>

      <div className="field">
        <label htmlFor="eq_email">
          <span>{c.emailLabel}</span> <span className="opt">{c.emailOptional}</span>
        </label>
        <input id="eq_email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={locked} />
      </div>

      <div className="field">
        <label htmlFor="eq_location">{c.locationLabel}</label>
        <input id="eq_location" type="text" autoComplete="address-level2" value={location} onChange={(e) => setLocation(e.target.value)} disabled={locked} />
      </div>

      <div className="field">
        <label htmlFor="eq_details">
          <span>{c.detailsLabel}</span> <span className="opt">{c.detailsOptional}</span>
        </label>
        <textarea id="eq_details" value={details} onChange={(e) => setDetails(e.target.value)} disabled={locked} />
      </div>

      <p className="hint">{c.consentNote}</p>

      {!done && (
        <button type="button" className="btn ghost" onClick={onBack} disabled={submitting}>
          {c.back}
        </button>
      )}
      {!done && (
        <button type="submit" className="btn sun" disabled={submitting} style={{ marginInlineStart: 10 }}>
          {submitting ? c.sending : c.send}
        </button>
      )}

      <div role="status" aria-live="polite">
        {status === 'sent' && (
          <div className="lp-ok show">
            <b>{c.sentTitle}</b>
            <p style={{ marginTop: 6 }}>{c.sentBody}</p>
          </div>
        )}
        {status === 'mock' && (
          <div className="lp-ok show warn">
            <b>{c.mockTitle}</b>
            <p style={{ marginTop: 6 }}>{c.mockBody}</p>
          </div>
        )}
        {status === 'error' && (
          <div className="lp-ok show err" role="alert">
            <b>{c.failTitle}</b>
          </div>
        )}
      </div>
    </form>
  );
}
