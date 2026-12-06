import { useState } from 'react';
import type { DocumentReceipt } from '../../types/tax';
import { fmtRM, toSen } from '../../utils/taxEngine';

interface DocumentsViewProps {
  documents: DocumentReceipt[];
  onAddDocument: (doc: DocumentReceipt) => void;
  onDeleteDocument: (docId: string) => void;
}

export function DocumentsView({
  documents,
  onAddDocument,
  onDeleteDocument,
}: DocumentsViewProps) {
  const [filterCat, setFilterCat] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [selectedDoc, setSelectedDoc] = useState<DocumentReceipt | null>(null);
  const [adding, setAdding] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] =
    useState<DocumentReceipt['categoryCode']>('PARENT_MEDICAL');
  const [newVendor, setNewVendor] = useState('');
  const [newAmount, setNewAmount] = useState('350');

  const categories = [
    { code: 'ALL', label: 'All Categories' },
    { code: 'PARENT_MEDICAL', label: 'Parent Medical' },
    { code: 'LIFESTYLE', label: 'Lifestyle' },
    { code: 'LIFESTYLE_SPORTS', label: 'Sports' },
    { code: 'SSPN', label: 'SSPN' },
    { code: 'EA_FORM', label: 'EA Form' },
  ];

  const categoryLabels: Record<DocumentReceipt['categoryCode'], string> = {
    PARENT_MEDICAL: 'Parent Medical',
    LIFESTYLE: 'Lifestyle',
    LIFESTYLE_SPORTS: 'Sports Equipment',
    SSPN: 'Net SSPN Savings',
    EDU_MED_INS: 'Education & Medical Insurance',
    EA_FORM: 'EA Pre-fill',
  };

  const filtered = documents.filter((d) => {
    const matchCat = filterCat === 'ALL' || d.categoryCode === filterCat;
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q ||
      d.title.toLowerCase().includes(q) ||
      d.vendor.toLowerCase().includes(q) ||
      d.referenceNo.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newVendor.trim()) return;
    const doc: DocumentReceipt = {
      id: `doc-${Date.now()}`,
      title: newTitle.trim(),
      categoryCode: newCategory,
      categoryLabel: categoryLabels[newCategory],
      vendor: newVendor.trim(),
      date: '2025-12-28',
      amountRM: Math.max(0, parseFloat(newAmount) || 0),
      status: 'Verified',
      referenceNo: `RCP-${Math.floor(100000 + Math.random() * 900000)}`,
      notes: 'Added to sandbox supporting receipt vault.',
    };
    onAddDocument(doc);
    setNewTitle('');
    setNewVendor('');
    setNewAmount('350');
    setAdding(false);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Supporting Documents &amp; Receipts
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Keep statutory records for 7 years under Section 82A Income Tax Act 1967.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm min-h-[40px] rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition duration-state-change"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            {adding ? 'close' : 'upload_file'}
          </span>
          <span>{adding ? 'Cancel' : 'Attach Receipt'}</span>
        </button>
      </header>

      {adding && (
        <form
          onSubmit={handleCreate}
          className="rounded-lg bg-light-surface-container-lowest/90 border border-light-outline-variant/70 shadow-sm p-gutter-lg grid grid-cols-1 md:grid-cols-2 gap-gutter-md"
        >
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="doc-title" className="font-label text-label-md">
              Receipt Description
            </label>
            <input
              id="doc-title"
              required
              maxLength={160}
              placeholder="e.g., Decathlon Running Shoes"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="rounded border border-light-outline-variant px-3 py-2 font-body text-body-md focus:border-light-primary focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="doc-vendor" className="font-label text-label-md">
              Merchant / Provider
            </label>
            <input
              id="doc-vendor"
              required
              maxLength={120}
              placeholder="e.g., Decathlon Malaysia Sdn Bhd"
              value={newVendor}
              onChange={(e) => setNewVendor(e.target.value)}
              className="rounded border border-light-outline-variant px-3 py-2 font-body text-body-md focus:border-light-primary focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="doc-cat" className="font-label text-label-md">
              Relief Category
            </label>
            <select
              id="doc-cat"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as DocumentReceipt['categoryCode'])}
              className="rounded border border-light-outline-variant px-3 py-2 font-body text-body-md focus:border-light-primary focus:outline-none"
            >
              <option value="PARENT_MEDICAL">Parent Medical (PARENT_MEDICAL)</option>
              <option value="LIFESTYLE">Lifestyle (LIFESTYLE)</option>
              <option value="LIFESTYLE_SPORTS">Sports Equipment (LIFESTYLE_SPORTS)</option>
              <option value="SSPN">Net SSPN Savings (SSPN)</option>
              <option value="EDU_MED_INS">Education &amp; Medical Insurance</option>
            </select>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="doc-amt" className="font-label text-label-md">
              Amount (RM)
            </label>
            <div className="flex items-center gap-gutter-sm">
              <input
                id="doc-amt"
                type="number"
                min={0}
                max={100000000}
                step={1}
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
                className="flex-1 rounded border border-light-outline-variant px-3 py-2 font-mono text-mono-md text-right tabular-nums focus:border-light-primary focus:outline-none"
              />
              <button
                type="submit"
                className="px-gutter-lg py-2 rounded bg-light-secondary text-light-on-secondary font-label text-label-lg hover:opacity-95"
              >
                Save Receipt
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-xs">
          {categories.map((cat) => (
            <button
              key={cat.code}
              type="button"
              onClick={() => setFilterCat(cat.code)}
              className={`px-gutter-md py-gutter-xs rounded font-label text-label-md transition duration-state-change ${
                filterCat === cat.code
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest border border-light-outline-variant/60 text-light-on-surface-variant hover:bg-light-surface-container-low'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search vendor or reference..."
          aria-label="Search receipts"
          className="w-full md:w-64 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md focus:border-light-primary focus:outline-none"
        />
      </div>

      {/* Document List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        {filtered.map((doc) => (
          <article
            key={doc.id}
            className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 shadow-sm p-gutter-md flex flex-col justify-between gap-gutter-sm"
          >
            <div className="flex items-start justify-between gap-gutter-sm">
              <div>
                <p className="font-label text-label-sm text-light-secondary">
                  {doc.categoryLabel} · {doc.date}
                </p>
                <h2 className="font-body text-title-md text-light-on-surface">{doc.title}</h2>
                <p className="font-body text-body-md text-light-on-surface-variant">{doc.vendor}</p>
              </div>
              <span className="font-mono text-mono-md text-light-primary tabular-nums shrink-0">
                {fmtRM(toSen(doc.amountRM))}
              </span>
            </div>

            <div className="flex items-center justify-between pt-gutter-xs border-t border-light-outline-variant/30">
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                {doc.referenceNo} · {doc.status}
              </span>
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setSelectedDoc(doc)}
                  className="font-label text-label-md text-light-primary hover:underline"
                >
                  Inspect
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteDocument(doc.id)}
                  className="font-label text-label-md text-light-error hover:underline"
                >
                  Remove
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-lg bg-light-surface-container-lowest/80 border border-light-outline-variant/60 p-gutter-xl text-center">
          <p className="font-body text-body-lg text-light-on-surface-variant">
            No supporting receipts match your current filter.
          </p>
        </div>
      )}

      {/* Detail Modal */}
      {selectedDoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Receipt details"
          className="fixed inset-0 z-50 bg-light-scrim/40 backdrop-blur-sm flex items-center justify-center p-gutter-md"
        >
          <div className="w-full max-w-lg rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-xl p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between gap-gutter-sm">
              <div>
                <p className="font-label text-label-sm text-light-secondary">
                  {selectedDoc.categoryCode} · {selectedDoc.status}
                </p>
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  {selectedDoc.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDoc(null)}
                aria-label="Close modal"
                className="p-1 rounded hover:bg-light-surface-container"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <dl className="grid grid-cols-2 gap-gutter-sm font-body text-body-md">
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant">Vendor</dt>
                <dd>{selectedDoc.vendor}</dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant">Amount</dt>
                <dd className="font-mono tabular-nums">{fmtRM(toSen(selectedDoc.amountRM))}</dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  Receipt Date
                </dt>
                <dd className="font-mono">{selectedDoc.date}</dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  Reference No
                </dt>
                <dd className="font-mono">{selectedDoc.referenceNo}</dd>
              </div>
            </dl>
            <p className="rounded bg-light-surface-container-low p-gutter-sm font-body text-body-md text-light-on-surface-variant">
              {selectedDoc.notes}
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedDoc(null)}
                className="px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
