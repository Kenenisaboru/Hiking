import { useState, useRef } from 'react';
import {
  Copy,
  Check,
  UploadCloud,
  CheckCircle2,
  Clock,
  XCircle,
  FileText,
} from 'lucide-react';
import { PAYMENT_CONFIG } from '../config/payment';
import { usePayments } from '../hooks/usePayments';
import { useI18n } from '../i18n/I18nContext';
import { useToast } from '../components/ToastContext';
import { LoadingState } from '../components/StatusFeedback';

function compressScreenshot(file, maxWidth = 1080, quality = 0.75) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select an image file (PNG, JPG, or WebP).'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error('Unable to read selected image.'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('File reading failed.'));
    reader.readAsDataURL(file);
  });
}

export default function PayPage() {
  const { t } = useI18n();
  const { showToast } = useToast();
  const { myPayments, sendPayment, submitting, loading } = usePayments();

  const [copiedId, setCopiedId] = useState(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState(String(PAYMENT_CONFIG.feePerStudent));
  const [method, setMethod] = useState(PAYMENT_CONFIG.accounts[0]?.name || 'Telebirr');
  const [reference, setReference] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState(null);
  const [compressing, setCompressing] = useState(false);
  const [formError, setFormError] = useState('');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const fileInputRef = useRef(null);

  const copyAccount = async (account) => {
    try {
      await navigator.clipboard.writeText(account.accountNumber);
      setCopiedId(account.id);
      showToast(`${account.name} number copied: ${account.accountNumber}`);
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      showToast('Clipboard access unavailable.', 'error');
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCompressing(true);
    setFormError('');
    try {
      const compressed = await compressScreenshot(file);
      setScreenshotUrl(compressed);
      showToast('Screenshot compressed and attached');
    } catch (err) {
      setFormError(err.message || 'Image compression failed.');
      showToast(err.message || 'Image compression failed.', 'error');
    } finally {
      setCompressing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmittedSuccess(false);

    if (!fullName.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!phone.trim()) {
      setFormError('Please enter your phone number.');
      return;
    }
    if (!reference.trim()) {
      setFormError('Please enter the transaction reference / SMS confirmation code.');
      return;
    }

    try {
      await sendPayment({
        fullName,
        phone,
        amount: Number(amount) || PAYMENT_CONFIG.feePerStudent,
        method,
        reference,
        screenshotUrl,
      });
      setSubmittedSuccess(true);
      showToast('Payment submitted for verification!');
      setReference('');
      setScreenshotUrl(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      setFormError(err.message || 'Failed to submit payment.');
      showToast(err.message || 'Submission error', 'error');
    }
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header & Fee Notice (Teal / Amber accent) */}
      <header className="space-y-2">
        <h1 className="text-2xl font-extrabold text-cream sm:text-3xl">{t('pay.title')}</h1>
        <p className="text-sm text-lavender">{t('pay.subtitle')}</p>

        <div className="rounded-2xl border border-dashed border-amber/40 bg-surface p-4 backdrop-blur-sm">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-mint">Contribution Share</p>
              <p className="text-xl font-extrabold text-cream">
                {PAYMENT_CONFIG.feePerStudent} {PAYMENT_CONFIG.currency}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-coral">Deadline</p>
              <p className="text-xs font-bold text-lavender">{PAYMENT_CONFIG.deadlineDate}</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-lavender leading-relaxed">
            {PAYMENT_CONFIG.deadlineNotice}
          </p>
        </div>

        <ol
          aria-label="Payment steps"
          className="grid grid-cols-3 gap-2 rounded-2xl border border-glass bg-surface p-3 backdrop-blur-sm"
        >
          {[
            { number: '01', label: 'Send contribution' },
            { number: '02', label: 'Add reference' },
            { number: '03', label: 'Await review' },
          ].map((step, index) => (
            <li key={step.number} className="flex items-start gap-2">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold ${
                  index === 0 ? 'bg-mint/20 text-mint' : 'bg-lavender/15 text-lavender'
                }`}
              >
                {step.number}
              </span>
              <span className="pt-1 text-[10px] font-semibold leading-tight text-cream">
                {step.label}
              </span>
            </li>
          ))}
        </ol>
      </header>

      {/* Official Payment Accounts */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-amber">
          {t('pay.accountsTitle')}
        </h2>
        <div className="space-y-2.5">
          {PAYMENT_CONFIG.accounts.map((acc) => {
            const isCopied = copiedId === acc.id;
            return (
              <div
                key={acc.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-glass bg-surface p-4 shadow-sm backdrop-blur-sm"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-cream">{acc.name}</span>
                    {acc.badge && (
                      <span className="rounded-full bg-mint/20 px-2 py-0.5 text-[10px] font-bold text-mint">
                        {acc.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 font-mono text-sm font-bold text-amber select-all">
                    {acc.accountNumber}
                  </p>
                  <p className="text-xs text-lavender truncate">{acc.accountHolder}</p>
                </div>

                <button
                  type="button"
                  onClick={() => copyAccount(acc)}
                  aria-label={`Copy ${acc.name} number`}
                  className={`inline-flex shrink-0 min-h-[42px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition active:scale-95 ${
                    isCopied
                      ? 'bg-mint/20 text-mint border border-mint/40'
                      : 'border border-amber/40 bg-night/70 text-amber hover:bg-amber hover:text-night'
                  }`}
                >
                  {isCopied ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Payment Form */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-amber">
          {t('pay.formTitle')}
        </h2>

        {submittedSuccess && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2.5 rounded-2xl border border-mint/50 bg-mint/15 p-4 text-sm font-semibold text-mint"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>Payment submitted! The organizing committee will review and confirm your status below.</span>
          </div>
        )}

        {formError && (
          <div
            role="alert"
            id="pay-form-error"
            aria-live="assertive"
            className="rounded-2xl border border-coral/60 bg-coral/15 p-3.5 text-sm text-cream"
          >
            {formError}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          aria-label="Payment verification form"
          className="space-y-4 rounded-3xl border border-glass bg-surface p-5 shadow-xl backdrop-blur-sm"
        >
          <div>
            <label htmlFor="pay-name" className="block text-xs font-bold uppercase tracking-wider text-amber">
              {t('pay.fullName')}
            </label>
            <input
              id="pay-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g., Abebe Kebede"
              autoComplete="name"
              required
              aria-describedby={formError ? 'pay-form-error' : undefined}
              className="mt-1.5 w-full rounded-xl border border-glass bg-night/70 px-4 py-2.5 text-sm text-cream placeholder:text-lavender/55 focus:border-amber focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="pay-phone" className="block text-xs font-bold uppercase tracking-wider text-amber">
                {t('pay.phone')}
              </label>
              <input
                id="pay-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0911..."
                autoComplete="tel"
                inputMode="tel"
                required
                aria-describedby={formError ? 'pay-form-error' : undefined}
                className="mt-1.5 w-full rounded-xl border border-glass bg-night/70 px-4 py-2.5 text-sm text-cream placeholder:text-lavender/55 focus:border-amber focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pay-amount" className="block text-xs font-bold uppercase tracking-wider text-amber">
                {t('pay.amountPaid', { currency: PAYMENT_CONFIG.currency })}
              </label>
              <input
                id="pay-amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="1"
                step="1"
                required
                className="mt-1.5 w-full rounded-xl border border-glass bg-night/70 px-4 py-2.5 text-sm text-cream focus:border-amber focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="pay-method" className="block text-xs font-bold uppercase tracking-wider text-amber">
                {t('pay.paymentMethod')}
              </label>
              <select
                id="pay-method"
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-glass bg-night/70 px-4 py-2.5 text-sm text-cream focus:border-amber focus:outline-none"
              >
                {PAYMENT_CONFIG.accounts.map((acc) => (
                  <option key={acc.id} value={acc.name}>
                    {acc.name}
                  </option>
                ))}
                <option value="Cash / Hand Delivery">Cash / Hand Delivery to Rep</option>
              </select>
            </div>

            <div>
              <label htmlFor="pay-ref" className="block text-xs font-bold uppercase tracking-wider text-amber">
                {t('pay.reference')}
              </label>
              <input
                id="pay-ref"
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="e.g., TB98472910"
                autoComplete="off"
                required
                aria-describedby={formError ? 'pay-form-error' : undefined}
                className="mt-1.5 w-full rounded-xl border border-glass bg-night/70 px-4 py-2.5 text-sm font-mono text-cream placeholder:text-lavender/55 focus:border-amber focus:outline-none"
              />
            </div>
          </div>

          {/* Screenshot Upload (< 500 KB client compression) */}
          <div>
            <span className="block text-xs font-bold uppercase tracking-wider text-amber">
              {t('pay.screenshot')}
            </span>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              type="button"
              disabled={compressing}
              onClick={() => fileInputRef.current?.click()}
              aria-describedby="payment-proof-help"
              className="mt-2 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-amber/40 bg-night/60 px-4 py-3 text-xs font-bold text-amber hover:bg-night/80 active:scale-95 disabled:opacity-50"
            >
              <UploadCloud className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>
                {compressing
                  ? t('pay.compressing')
                  : screenshotUrl
                  ? 'Replace Screenshot'
                  : 'Tap to select proof screenshot (< 500 KB)'}
              </span>
            </button>
            <p id="payment-proof-help" className="mt-1.5 text-xs text-lavender">
              Add a clear image of your transfer confirmation. This is optional.
            </p>

            {screenshotUrl && (
              <div className="mt-3 relative rounded-2xl overflow-hidden border border-glass bg-night/50 p-2">
                <img
                  src={screenshotUrl}
                  alt="Transfer screenshot preview"
                  className="max-h-48 w-full object-contain rounded-xl"
                />
                <button
                  type="button"
                  onClick={() => setScreenshotUrl(null)}
                  className="mt-1 text-[11px] font-bold text-coral hover:underline block text-center w-full"
                >
                  Remove Screenshot
                </button>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting || compressing}
            aria-busy={submitting || compressing}
            className="min-h-[52px] w-full rounded-full bg-cta-gradient px-6 py-3 text-base font-extrabold text-night shadow-lg transition hover:brightness-105 active:scale-95 disabled:opacity-60"
          >
            {submitting ? t('pay.submitting') : t('pay.submit')}
          </button>
        </form>
      </section>

      {/* "My Payments" List */}
      <section className="space-y-3 pt-2">
        <h2 className="text-sm font-bold uppercase tracking-wider text-amber">
          {t('pay.myPaymentsTitle')}
        </h2>

        {loading ? (
          <LoadingState />
        ) : myPayments.length === 0 ? (
          <div className="rounded-2xl border border-glass bg-surface p-6 text-center text-xs text-lavender backdrop-blur-sm">
            <FileText className="mx-auto mb-2 h-7 w-7 text-amber/60" aria-hidden="true" />
            {t('pay.noPayments')}
          </div>
        ) : (
          <div className="space-y-2.5">
            {myPayments.map((p) => {
              const isApproved = p.status === 'approved';
              const isPending = p.status === 'pending';
              const isRejected = p.status === 'rejected';

              return (
                <div
                  key={p.id}
                  className={`rounded-2xl border p-4 transition backdrop-blur-sm ${
                    isApproved
                      ? 'border-mint/45 bg-mint/10'
                      : isRejected
                      ? 'border-coral/50 bg-coral/10'
                      : 'border-amber/40 bg-surface'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {isApproved && <CheckCircle2 className="h-5 w-5 text-mint shrink-0" />}
                      {isPending && <Clock className="h-5 w-5 text-amber shrink-0 animate-pulse motion-reduce:animate-none" />}
                      {isRejected && <XCircle className="h-5 w-5 text-coral shrink-0" />}
                      <span className="font-bold text-cream">
                        {p.amount} {PAYMENT_CONFIG.currency}
                      </span>
                    </div>

                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        isApproved
                          ? 'bg-mint/20 text-mint'
                          : isRejected
                          ? 'bg-coral/20 text-coral'
                          : 'bg-amber/20 text-amber'
                      }`}
                    >
                      {t(`pay.statuses.${p.status}`)}
                    </span>
                  </div>

                  <div className="mt-2 text-xs text-lavender space-y-0.5 font-mono">
                    <p>Method: {p.method}</p>
                    <p>Ref: {p.reference}</p>
                  </div>

                  {p.organizerNote && (
                    <div className="mt-2.5 rounded-xl border border-glass bg-night/55 p-2.5 text-xs text-cream">
                      <span className="font-bold text-amber">Organizer Note: </span>
                      {p.organizerNote}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
