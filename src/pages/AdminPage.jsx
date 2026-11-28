import { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  X,
  AlertCircle,
  Users,
  Search,
  ExternalLink,
} from 'lucide-react';
import { PAYMENT_CONFIG } from '../config/payment';
import { usePayments } from '../hooks/usePayments';
import { useToast } from '../components/ToastContext';
import { LoadingState, ErrorState } from '../components/StatusFeedback';

export default function AdminPage() {
  const { showToast } = useToast();
  const { payments, summary, loading, error, reload, changeStatus } = usePayments();

  const [filter, setFilter] = useState('all'); // 'all' | 'pending' | 'approved' | 'rejected'
  const [search, setSearch] = useState('');
  const [selectedScreenshot, setSelectedScreenshot] = useState(null);
  const [reviewModalPayment, setReviewModalPayment] = useState(null);
  const [reviewAction, setReviewAction] = useState('approved');
  const [organizerNote, setOrganizerNote] = useState('');

  if (loading) return <LoadingState message="Loading organizer dashboard..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const filteredPayments = payments.filter((p) => {
    if (filter !== 'all' && p.status !== filter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        p.fullName.toLowerCase().includes(q) ||
        p.phone.includes(q) ||
        p.reference.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const openReviewModal = (payment, action) => {
    setReviewModalPayment(payment);
    setReviewAction(action);
    setOrganizerNote(payment.organizerNote || (action === 'approved' ? 'Verified on bank/Telebirr statement.' : 'Reference code could not be verified.'));
  };

  const handleConfirmStatus = async () => {
    if (!reviewModalPayment) return;
    try {
      await changeStatus(reviewModalPayment.id, reviewAction, organizerNote);
      showToast(`Payment marked as ${reviewAction}`);
      setReviewModalPayment(null);
    } catch {
      showToast('Failed to update status', 'error');
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <header className="space-y-1">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-amber/50 bg-amber/10 px-3 py-0.5 text-xs font-bold text-amber">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span>Organizer Portal (UI Phase 1)</span>
        </div>
        <h1 className="text-2xl font-extrabold text-cream sm:text-3xl">Payment Approvals</h1>
        <p className="text-sm text-cream-muted">Verify transactions and track collection revenue</p>
      </header>

      {/* Financial Summary KPI Cards */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-dashed border-emerald-500/50 bg-forest-light/75 p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Total Collected</p>
          <p className="mt-1 text-2xl font-extrabold text-cream">
            {summary?.totalCollected || 0}
            <span className="text-xs font-normal text-cream-muted ml-1">ETB</span>
          </p>
        </div>

        <div className="rounded-2xl border border-dashed border-amber/50 bg-forest-light/75 p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber">Target Expected</p>
          <p className="mt-1 text-2xl font-extrabold text-amber">
            {summary?.totalExpectedAmount || 0}
            <span className="text-xs font-normal text-cream-muted ml-1">ETB</span>
          </p>
        </div>

        <div className="rounded-2xl border border-dashed border-amber/40 bg-forest-light/75 p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber">Pending Review</p>
          <p className="mt-1 text-2xl font-extrabold text-amber">
            {summary?.pendingCount || 0}
          </p>
        </div>

        <div className="rounded-2xl border border-dashed border-orange/40 bg-forest-light/75 p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-orange">Unpaid Going</p>
          <p className="mt-1 text-2xl font-extrabold text-orange">
            {summary?.unpaidClassmates?.length || 0}
          </p>
        </div>
      </section>

      {/* Filter and Search Bar */}
      <section className="space-y-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cream-muted/70" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student, phone, or reference..."
            className="w-full rounded-xl border border-cream/20 bg-forest-deep/80 py-2.5 pl-10 pr-4 text-sm text-cream placeholder:text-cream-muted/50 focus:border-amber focus:outline-none"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: 'All Submissions' },
            { id: 'pending', label: `Pending (${summary?.pendingCount || 0})` },
            { id: 'approved', label: `Approved (${summary?.approvedCount || 0})` },
            { id: 'rejected', label: `Rejected (${summary?.rejectedCount || 0})` },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition min-h-[36px] ${
                filter === f.id
                  ? 'border-amber bg-amber text-forest-deep'
                  : 'border-cream/20 bg-forest-light/60 text-cream-muted hover:border-amber/40'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      {/* Submissions List */}
      <section className="space-y-3">
        {filteredPayments.length === 0 ? (
          <div className="rounded-2xl border border-cream/15 bg-forest-light/60 p-8 text-center text-xs text-cream-muted">
            No payments matching the selected criteria.
          </div>
        ) : (
          filteredPayments.map((p) => {
            const isApproved = p.status === 'approved';
            const isPending = p.status === 'pending';
            const isRejected = p.status === 'rejected';

            return (
              <div
                key={p.id}
                className="rounded-3xl border border-cream/15 bg-forest-light/75 p-4 shadow-md space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-extrabold text-base text-cream">{p.fullName}</h3>
                    <a
                      href={`tel:${p.phone}`}
                      className="text-xs font-mono text-amber hover:underline"
                    >
                      {p.phone}
                    </a>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                      isApproved
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        : isRejected
                        ? 'bg-orange/20 text-orange border border-orange/40'
                        : 'bg-amber/20 text-amber border border-amber/40'
                    }`}
                  >
                    {p.status.toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-forest-deep/70 p-3 rounded-2xl border border-cream/10">
                  <div>
                    <span className="text-cream-muted block text-[10px] uppercase">Amount</span>
                    <span className="text-sm font-extrabold text-amber">
                      {p.amount} {PAYMENT_CONFIG.currency}
                    </span>
                  </div>
                  <div>
                    <span className="text-cream-muted block text-[10px] uppercase">Method</span>
                    <span className="font-semibold text-cream">{p.method}</span>
                  </div>
                  <div className="col-span-2 pt-1 border-t border-cream/10">
                    <span className="text-cream-muted block text-[10px] uppercase">Reference</span>
                    <span className="text-xs font-bold text-cream select-all">{p.reference}</span>
                  </div>
                </div>

                {p.organizerNote && (
                  <p className="text-xs text-cream-muted italic bg-black/20 p-2.5 rounded-xl border border-cream/10">
                    Note: {p.organizerNote}
                  </p>
                )}

                {/* Actions: View screenshot & Approve / Reject */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-cream/10">
                  {p.screenshotUrl ? (
                    <button
                      type="button"
                      onClick={() => setSelectedScreenshot(p.screenshotUrl)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-amber hover:underline py-1.5"
                    >
                      <Eye className="h-4 w-4" />
                      <span>View Screenshot</span>
                    </button>
                  ) : (
                    <span className="text-[11px] text-cream-muted/70 italic">No screenshot attached</span>
                  )}

                  <div className="flex gap-2 ml-auto">
                    {!isApproved && (
                      <button
                        type="button"
                        onClick={() => openReviewModal(p, 'approved')}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow hover:bg-emerald-500 active:scale-95"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Approve</span>
                      </button>
                    )}
                    {!isRejected && (
                      <button
                        type="button"
                        onClick={() => openReviewModal(p, 'rejected')}
                        className="inline-flex items-center gap-1 rounded-full border border-orange/60 bg-orange/15 px-3 py-1.5 text-xs font-bold text-orange hover:bg-orange/25 active:scale-95"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Reject</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </section>

      {/* Unpaid Going Classmates Section */}
      <section className="space-y-3 pt-2">
        <div className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-orange" />
          <h2 className="text-base font-bold text-cream">Going RSVP (Payment Not Yet Confirmed)</h2>
        </div>

        {summary?.unpaidClassmates?.length === 0 ? (
          <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/20 p-4 text-center text-xs font-bold text-emerald-400">
            All going classmates have verified payments!
          </div>
        ) : (
          <div className="rounded-2xl border border-cream/15 bg-forest-light/65 p-4 space-y-2.5">
            {summary?.unpaidClassmates?.map((u) => (
              <div key={u.id} className="flex items-center justify-between text-xs py-1 border-b border-cream/10 last:border-0">
                <span className="font-bold text-cream">{u.name}</span>
                <span className="text-orange font-semibold">
                  Due: {(1 + (u.guests || 0)) * PAYMENT_CONFIG.feePerStudent} ETB
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Screenshot Preview Modal */}
      {selectedScreenshot && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedScreenshot(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-cream/20 bg-forest-deep shadow-2xl"
          >
            <div className="flex items-center justify-between p-3 border-b border-cream/10">
              <span className="text-xs font-bold text-amber">Payment Transfer Proof</span>
              <button
                type="button"
                onClick={() => setSelectedScreenshot(null)}
                className="rounded-full p-1 text-cream hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={selectedScreenshot}
              alt="Transfer proof"
              className="max-h-[75dvh] w-full object-contain bg-black"
            />
          </div>
        </div>
      )}

      {/* Review Modal (Add Note on Approve/Reject) */}
      {reviewModalPayment && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-cream/20 bg-forest-light p-5 space-y-4 shadow-2xl">
            <h3 className="text-base font-extrabold text-cream">
              Mark Payment as {reviewAction.toUpperCase()}
            </h3>
            <p className="text-xs text-cream-muted">
              Student: <span className="text-cream font-bold">{reviewModalPayment.fullName}</span> ({reviewModalPayment.amount} ETB)
            </p>

            <div>
              <label htmlFor="admin-note" className="block text-xs font-bold uppercase tracking-wider text-amber mb-1">
                Organizer Verification Note
              </label>
              <textarea
                id="admin-note"
                rows={3}
                value={organizerNote}
                onChange={(e) => setOrganizerNote(e.target.value)}
                className="w-full rounded-xl border border-cream/20 bg-forest-deep px-3 py-2 text-xs text-cream focus:border-amber focus:outline-none"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setReviewModalPayment(null)}
                className="flex-1 rounded-full border border-cream/20 py-2.5 text-xs font-bold text-cream hover:bg-forest-deep"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmStatus}
                className={`flex-1 rounded-full py-2.5 text-xs font-extrabold text-white shadow ${
                  reviewAction === 'approved' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-orange-600 hover:bg-orange-500'
                }`}
              >
                Confirm {reviewAction}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
