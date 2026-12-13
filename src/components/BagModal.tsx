import React, { useEffect, useRef, useState } from 'react';
import { findProductVariant, formatEGP, WHATSAPP_NUMBER } from '../data/products';

export interface BagEntry {
  id: number;
  quantity: number;
}

interface BagModalProps {
  open: boolean;
  onClose: () => void;
  entries: BagEntry[];
  onUpdateQty: (id: number, delta: number) => void;
  onRemove: (id: number) => void;
}

export const BagModal: React.FC<BagModalProps> = ({
  open,
  onClose,
  entries,
  onUpdateQty,
  onRemove,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const resolvedItems = entries
    .map((entry) => {
      const match = findProductVariant(entry.id);
      if (!match) return null;
      return {
        ...entry,
        product: match.product,
        size: match.size,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const totalOrderPrice = resolvedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const buildWhatsAppUrl = () => {
    const lines: string[] = [
      'طلب جديد من متجر VeRo-store',
      '',
      'بيانات العميل:',
      `• الاسم بالكامل: ${fullName.trim()}`,
      `• العنوان: ${address.trim()}`,
      '',
      'تفاصيل الطلب:',
    ];

    resolvedItems.forEach((item, idx) => {
      const colorText =
        item.product.color && item.product.color !== '—'
          ? ` (اللون: ${item.product.color})`
          : '';
      lines.push(
        `${idx + 1}. ${item.product.name}${colorText}`,
        `   - المقاس: ${item.size}`,
        `   - الكمية: ${item.quantity}`,
        `   - سعر القطعة: ${formatEGP(item.product.price)}`,
        `   - الإجمالي: ${formatEGP(item.product.price * item.quantity)}`
      );
    });

    lines.push('', `إجمالي سعر الطلب: ${formatEGP(totalOrderPrice)}`);

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvedItems.length) {
      setError('الحقيبة فارغة، يرجى إضافة منتج أولاً.');
      return;
    }
    if (!fullName.trim()) {
      setError('يرجى إدخال الاسم بالكامل.');
      return;
    }
    if (!address.trim()) {
      setError('يرجى إدخال العنوان بالتفصيل.');
      return;
    }
    setError('');

    const url = buildWhatsAppUrl();
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) {
      const r = e.currentTarget.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      ) {
        onClose();
      }
    }
  };

  return (
    <dialog
      ref={dialogRef}
      id="bag-dialog"
      className="bag-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={handleBackdropClick}
    >
      <div className="bag-heading">
        <h2>حقيبة التسوق</h2>
        <button type="button" id="close-bag" aria-label="إغلاق حقيبة التسوق" onClick={onClose}>
          ×
        </button>
      </div>

      <p className="bag-note">
        أدخل بياناتك لإتمام الطلب وإرسال تفاصيل المنتجات مباشرة عبر واتساب.
      </p>

      <div id="bag-items">
        {resolvedItems.length === 0 ? (
          <p className="bag-note">
            حقيبة التسوق فارغة حالياً. اختر المقاس وأضف القطعة التي تناسبك.
          </p>
        ) : (
          resolvedItems.map((item) => {
            const colorLabel =
              item.product.color && item.product.color !== '—'
                ? ` · اللون: ${item.product.color}`
                : '';
            return (
              <div className="bag-row" key={item.id}>
                <img src={item.product.thumbImage} alt={item.product.name} />
                <div>
                  <h3>{item.product.name}</h3>
                  <p>
                    المقاس: {item.size}
                    {colorLabel} · سعر القطعة: {formatEGP(item.product.price)}
                  </p>
                  <p>
                    الإجمالي: {formatEGP(item.product.price * item.quantity)}
                  </p>
                  <div className="bag-qty">
                    <button
                      type="button"
                      aria-label={`تقليل كمية ${item.product.name}`}
                      onClick={() => onUpdateQty(item.id, -1)}
                    >
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      aria-label={`زيادة كمية ${item.product.name}`}
                      onClick={() => onUpdateQty(item.id, 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  className="bag-remove"
                  aria-label={`حذف ${item.product.name}`}
                  onClick={() => onRemove(item.id)}
                >
                  ×
                </button>
              </div>
            );
          })
        )}
      </div>

      {resolvedItems.length > 0 && (
        <form className="bag-form" onSubmit={handleCheckout} noValidate>
          <div className="bag-field">
            <label htmlFor="customer-full-name">الاسم بالكامل *</label>
            <input
              id="customer-full-name"
              type="text"
              placeholder="اكتب اسمك الثلاثي"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (error) setError('');
              }}
              required
            />
          </div>

          <div className="bag-field">
            <label htmlFor="customer-address">العنوان بالتفصيل *</label>
            <textarea
              id="customer-address"
              rows={2}
              placeholder="المحافظة، المنطقة، اسم الشارع، رقم العقار / الشقة"
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                if (error) setError('');
              }}
              required
            />
          </div>

          {error && (
            <p className="bag-error" role="alert">
              {error}
            </p>
          )}

          <p id="bag-total">
            <span>إجمالي الطلب:</span>
            <span>{formatEGP(totalOrderPrice)}</span>
          </p>

          <button type="submit" id="export-bag" disabled={resolvedItems.length === 0}>
            <span>إتمام الطلب عبر واتساب</span>
          </button>
        </form>
      )}

      {resolvedItems.length === 0 && (
        <button type="button" id="export-bag" disabled>
          إتمام الطلب عبر واتساب
        </button>
      )}
    </dialog>
  );
};
