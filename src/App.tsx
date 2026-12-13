import React, { useEffect, useRef, useState } from 'react';
import { BagModal, type BagEntry } from './components/BagModal';
import { RunwayShowcase } from './components/RunwayShowcase';
import type { RunwaySectionElement } from './lib/runwayElement';

const STORAGE_KEY = 'vero-store-bag-v1';

export default function App() {
  const [entries, setEntries] = useState<BagEntry[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (Array.isArray(saved)) {
        return saved.filter(
          (e) =>
            e &&
            Number.isSafeInteger(e.id) &&
            Number.isSafeInteger(e.quantity) &&
            e.quantity > 0 &&
            e.quantity <= 20
        );
      }
    } catch {
      /* ignore storage read error */
    }
    return [];
  });
  const [bagOpen, setBagOpen] = useState(false);
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const runwayRef = useRef<RunwaySectionElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      /* ignore storage write error */
    }
  }, [entries]);

  const showToast = (message: string) => {
    setToast(message);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 2600);
  };

  useEffect(() => {
    const onAddToBag = (e: Event) => {
      const customEvent = e as CustomEvent<{ variantId: number }>;
      const variantId = customEvent.detail?.variantId;
      if (!Number.isSafeInteger(variantId)) return;

      setEntries((prev) => {
        const existing = prev.find((item) => item.id === variantId);
        if (existing) {
          return prev.map((item) =>
            item.id === variantId
              ? { ...item, quantity: Math.min(20, item.quantity + 1) }
              : item
          );
        }
        return [...prev, { id: variantId, quantity: 1 }];
      });
      showToast('تمت إضافة القطعة إلى حقيبة التسوق');
    };

    const onOpenBag = () => {
      setBagOpen(true);
    };

    window.addEventListener('rw:add-to-bag', onAddToBag);
    window.addEventListener('rw:open-bag', onOpenBag);
    return () => {
      window.removeEventListener('rw:add-to-bag', onAddToBag);
      window.removeEventListener('rw:open-bag', onOpenBag);
      clearTimeout(toastTimerRef.current);
    };
  }, []);

  const totalItems = entries.reduce((sum, item) => sum + item.quantity, 0);

  const handleUpdateQty = (id: number, delta: number) => {
    setEntries((prev) =>
      prev
        .map((item) =>
          item.id === id
            ? { ...item, quantity: Math.min(20, Math.max(0, item.quantity + delta)) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemove = (id: number) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const handleGoToFirstLook = (e: React.MouseEvent) => {
    e.preventDefault();
    runwayRef.current?.zoom(false);
    runwayRef.current?.go(0);
  };

  const handleFocusStage = (e: React.MouseEvent) => {
    e.preventDefault();
    runwayRef.current?.zoom(false);
  };

  return (
    <>
      <header className="site-header shopify-section-group-header-group" id="top">
        <a
          href="#top"
          className="brand"
          aria-label="VeRo-store الرئيسية"
          onClick={handleGoToFirstLook}
        >
          <span className="brand-wordmark">VeRo-store</span>
        </a>

        <nav aria-label="القائمة الرئيسية">
          <a href="#top" onClick={handleGoToFirstLook}>
            الرئيسية
          </a>
          <a href="#runway" aria-current="page" onClick={handleFocusStage}>
            العرض التفاعلي
          </a>
          <button type="button" onClick={() => setBagOpen(true)}>
            حقيبة التسوق
          </button>
        </nav>

        <button
          id="open-bag"
          type="button"
          aria-label="فتح حقيبة التسوق"
          onClick={() => setBagOpen(true)}
        >
          <svg
            width="22"
            height="24"
            viewBox="0 0 24 26"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            aria-hidden="true"
          >
            <path d="M4 8h16l1 16H3L4 8zM8 8V6a4 4 0 0 1 8 0v2" />
          </svg>
          <span data-cart-count>{totalItems}</span>
        </button>
      </header>

      <main id="runway">
        <RunwayShowcase runwayRef={runwayRef} />
      </main>

      <BagModal
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        entries={entries}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemove}
      />

      <div id="bag-status" className={toast ? 'is-on' : ''} role="status" aria-live="polite">
        {toast}
      </div>
    </>
  );
}
