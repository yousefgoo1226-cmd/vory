import React, { useEffect } from 'react';
import { formatEGP, PRODUCT_LOOKS } from '../data/products';
import { registerRunwayElement, type RunwaySectionElement } from '../lib/runwayElement';

interface RunwayShowcaseProps {
  runwayRef: React.RefObject<RunwaySectionElement | null>;
}

const runwayVars = {
  '--rw-c-stage': '#ffffff',
  '--rw-c-panel': '#ffffff',
  '--rw-c-text': '#151413',
  '--rw-c-muted': '#66625c',
  '--rw-c-accent': '#0e0e0e',
  '--rw-c-on-accent': '#ffffff',
  '--rw-c-line': '#c8c8c8',
  '--rw-card': '#DFDFDF',
  '--rw-hf': 'var(--font-heading--family, inherit)',
  '--rw-hw': '600',
  '--rw-h-d': '42px',
  '--rw-h-m': '24px',
  '--rw-sub-d': '13px',
  '--rw-sub-m': '12px',
  '--rw-eyebrow-d': '11px',
  '--rw-eyebrow-m': '10px',
  '--rw-label-d': '11px',
  '--rw-label-m': '10px',
  '--rw-chip-d': '17px',
  '--rw-chip-m': '16px',
  '--rw-ph-d': '18px',
  '--rw-ph-m': '16px',
  '--rw-pt-size-d': '14px',
  '--rw-pt-size-m': '13px',
  '--rw-price-d': '14px',
  '--rw-price-m': '13px',
  '--rw-opt-d': '12px',
  '--rw-opt-m': '12px',
  '--rw-total-d': '17px',
  '--rw-total-m': '16px',
  '--rw-thumb-d': '92px',
  '--rw-thumb-m': '64px',
  '--rw-thumb-radius': '0px',
  '--rw-morph': '900ms',
  '--rw-bar-r': '20px',
  '--rw-panel-w': '390px',
  '--rw-panel-pad-d': '32px',
  '--rw-radius': '0px',
  '--rw-max': 'none',
  '--rw-speed': '5s',
  '--rw-ax': '40%',
  '--rw-btn-radius': '0px',
  '--rw-pill-radius': '30px',
  '--rw-add-radius': '20px',
} as React.CSSProperties;

export const RunwayShowcase = React.memo(function RunwayShowcase({
  runwayRef,
}: RunwayShowcaseProps) {
  useEffect(() => {
    registerRunwayElement();
  }, []);

  const handleZoomCurrent = () => {
    runwayRef.current?.zoom(true);
  };

  return (
    <runway-section
      ref={runwayRef}
      id="VeRo-Runway-Showcase"
      className="rw rw--add-icon rw--popup rw--list has-dividers has-border"
      data-feel="balanced"
      data-blur="true"
      data-mblur="true"
      data-style="ring"
      data-mstyle="classic"
      data-fit="true"
      data-height-mode="original"
      data-height-vh="100"
      data-mheight-mode="custom"
      data-mheight-vh="106"
      data-reflect="false"
      data-autoplay="true"
      data-speed="5000"
      data-after-add="stay"
      data-msg-choose="اختر المقاس أولاً: [items]"
      data-msg-error="تعذرت الإضافة إلى الحقيبة. حاول مرة أخرى."
      data-msg-soldout="غير متوفر"
      style={runwayVars}
    >
      <div className="rw__sticky">
        <div className="rw__grid">
          <div className="rw__left">
            <div className="rw__head">
              <div className="rw__intro">
                <h1 className="rw__title">تشكيلة VeRo-store.</h1>
                <p className="rw__sub">
                  ست قطع مختارة معروضة كلٌ على مانيكان منفصل. اضغط على النقطة أو اسحب للاستعراض.
                </p>
              </div>
              <span className="rw__sr" aria-live="polite" aria-atomic="true" data-rw-live />
            </div>

            <div
              className="rw__stage"
              data-rw-stage
              tabIndex={0}
              role="region"
              aria-roledescription="carousel"
              aria-label="عرض أزياء VeRo-store — استخدم الأسهم أو اسحب للتبديل بين القطع"
            >
              <div className="rw__actors" data-rw-actors>
                {PRODUCT_LOOKS.map((look) => (
                  <div
                    className="rw__model"
                    data-rw-model
                    data-index={look.index}
                    aria-hidden="true"
                    key={`actor-${look.id}`}
                  >
                    <span className="rw__shadow" aria-hidden="true" />
                    <div
                      className="rw__figure"
                      style={{ '--rw-ar': '0.558' } as React.CSSProperties}
                    >
                      <div className="rw__art">
                        <img
                          src={look.modelImage640}
                          srcSet={`${look.modelImage640} 640w, ${look.modelImageFull} 768w`}
                          sizes="(min-width: 1800px) 540px, (min-width: 750px) 420px, 320px"
                          loading="eager"
                          decoding="async"
                          data-model-image
                          alt={look.name}
                          width={640}
                          height={1147}
                          draggable={false}
                        />
                        <button
                          type="button"
                          className="rw__hit"
                          data-rw-go={look.index}
                          aria-label={`القطعة ${look.index + 1}: ${look.name}`}
                          tabIndex={-1}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rw__heroes" data-rw-heroes>
                {PRODUCT_LOOKS.map((look, idx) => (
                  <div
                    key={`hero-${look.id}`}
                    className={`rw__hero${idx === 0 ? ' is-on' : ''}`}
                    data-rw-hero
                    data-index={look.index}
                    data-name={look.name}
                    data-label={`القطعة ${look.index + 1}: ${look.name}`}
                    data-probe={look.modelImage640}
                  >
                    <div className="rw__morph">
                      <span className="rw__shadow" aria-hidden="true" />
                      <div
                        className="rw__figure"
                        style={{ '--rw-ar': '0.558' } as React.CSSProperties}
                      >
                        <div className="rw__art">
                          <img
                            src={look.modelImage640}
                            srcSet={`${look.modelImage640} 640w, ${look.modelImageFull} 768w`}
                            sizes="(min-width: 1800px) 540px, (min-width: 750px) 420px, 320px"
                            loading="eager"
                            decoding="async"
                            data-model-image
                            alt={look.name}
                            width={640}
                            height={1147}
                            draggable={false}
                          />
                          <button
                            type="button"
                            className="rw__zoom"
                            data-rw-zoom
                            aria-label={`تكبير العرض: ${look.name}`}
                            tabIndex={idx === 0 ? 0 : -1}
                          />
                          <div className="rw__pins">
                            <button
                              type="button"
                              className="rw__pin"
                              data-rw-pin="1"
                              data-tip={look.name}
                              style={
                                {
                                  left: `${look.pin.x}%`,
                                  top: `${look.pin.y}%`,
                                  '--pi': 1,
                                } as React.CSSProperties
                              }
                              aria-label={`1: ${look.name}`}
                              tabIndex={-1}
                            >
                              <span className="rw__pin-dot" aria-hidden="true">
                                1
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <span className="rw__sweep" aria-hidden="true" />
              <span className="rw__cursor" data-rw-cursor aria-hidden="true">
                <span className="rw__cursor-in">
                  <span className="rw__cursor-label rw__cursor-drag">اسحب</span>
                  <span className="rw__cursor-label rw__cursor-view">عرض</span>
                </span>
              </span>
              <span className="rw__walk" aria-hidden="true">
                <span className="rw__walk-line" />
              </span>
            </div>

            <div className="rw__controls">
              <button
                type="button"
                className="rw__icon"
                data-rw-prev
                aria-label="القطعة السابقة"
              >
                <svg
                  width="26"
                  height="14"
                  viewBox="0 0 26 14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M1 7h24M19 1l6 6-6 6" />
                </svg>
              </button>

              <div className="rw__ticks">
                {PRODUCT_LOOKS.map((look, idx) => (
                  <button
                    key={`tick-${look.id}`}
                    type="button"
                    className="rw__tick"
                    data-rw-tick={look.index}
                    aria-current={idx === 0 ? 'true' : 'false'}
                    aria-label={`القطعة ${look.index + 1}: ${look.name}`}
                  >
                    <span className="rw__tick-bar" aria-hidden="true" />
                    <span className="rw__tick-label" aria-hidden="true">
                      {look.lookNumberLabel}
                      <span className="rw__tick-name">&nbsp;&nbsp;{look.shortTitle}</span>
                    </span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="rw__icon rw__auto"
                data-rw-auto
                aria-pressed="false"
                aria-label="تشغيل تلقائي"
              >
                <svg
                  className="rw__i-play"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M7 4.5v15l12.5-7.5z" />
                </svg>
                <svg
                  className="rw__i-pause"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M6.5 4.5h3.5v15H6.5zM14 4.5h3.5v15H14z" />
                </svg>
              </button>

              <button
                type="button"
                className="rw__icon"
                data-rw-next
                aria-label="القطعة التالية"
              >
                <svg
                  width="26"
                  height="14"
                  viewBox="0 0 26 14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M25 7H1M7 1L1 7l6 6" />
                </svg>
              </button>
            </div>

            <div
              className="rw__lb"
              data-rw-lb
              data-word="القطعة"
              role="region"
              aria-label="تكبير العرض"
              aria-hidden="true"
            >
              <div className="rw__lb-stage" data-rw-lb-stage />
              <div className="rw__lb-top">
                <p className="rw__lb-cap">
                  <span className="rw__lb-kicker" data-rw-lb-kicker />
                  <span className="rw__lb-name" data-rw-lb-name />
                </p>
                <button
                  type="button"
                  className="rw__lb-close"
                  data-rw-zoom-close
                  aria-label="إغلاق التكبير"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path d="M5 5l14 14M19 5L5 19" />
                  </svg>
                </button>
              </div>
              <p className="rw__lb-hint">اضغط على النقطة لتحديد القطعة</p>
            </div>
          </div>

          <aside className="rw__panel has-rule" aria-label="تفاصيل القطعة">
            <div className="rw__panel-inner">
              <div className="rw__panel-head">
                <h2 className="rw__panel-title">تفاصيل القطعة</h2>
                <span className="rw__label" data-rw-pieces>
                  قطعة واحدة
                </span>
              </div>

              {PRODUCT_LOOKS.map((look, idx) => {
                const pickerId = `Picker-${look.id}`;
                const radioName = `Opt-${look.id}`;
                const variantsJson = JSON.stringify(
                  look.variantIds.map((v) => ({
                    id: v.id,
                    a: true,
                    o: [v.size],
                  }))
                );
                const colorText = `اللون: ${look.color}`;

                return (
                  <div
                    key={`panel-${look.id}`}
                    className={`rw__look-panel${idx === 0 ? ' is-in' : ''}`}
                    data-rw-panel={look.index}
                    hidden={idx !== 0}
                  >
                    <div className="rw__mhead">
                      <span className="rw__mhead-title">{look.name}</span>
                      <span className="rw__label">قطعة واحدة</span>
                    </div>

                    <ul className="rw__items" role="list">
                      <li
                        className="rw__item"
                        data-rw-card="1"
                        style={{ '--i': 1 } as React.CSSProperties}
                        data-title={look.name}
                      >
                        <div
                          className="rw__media"
                          role="button"
                          tabIndex={0}
                          aria-label={`عرض ${look.name}`}
                          onClick={handleZoomCurrent}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleZoomCurrent();
                            }
                          }}
                        >
                          <img
                            src={look.thumbImage}
                            loading="lazy"
                            decoding="async"
                            alt={look.name}
                            width={480}
                            height={600}
                          />
                          <span className="rw__num">1</span>
                        </div>

                        <div className="rw__info">
                          <span className="rw__type">VeRo-store · {colorText}</span>
                          <button
                            type="button"
                            className="rw__name"
                            onClick={handleZoomCurrent}
                          >
                            {look.name}
                          </button>
                          <span className="rw__price">
                            <span>{formatEGP(look.price)}</span>
                          </span>
                          <span className="rw__meta-sizes">
                            المقاسات المتاحة: {look.sizes.join(' ، ')}
                          </span>
                        </div>

                        <button
                          type="button"
                          className="rw__add"
                          data-rw-add
                          aria-expanded="false"
                          aria-controls={pickerId}
                          aria-label={`اختيار المقاس وإضافة: ${look.name}`}
                          data-added-label={`تمت الإضافة إلى الحقيبة: ${look.name}`}
                        >
                          <svg
                            className="rw__i-plus"
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.3"
                            strokeLinecap="round"
                            aria-hidden="true"
                            focusable="false"
                          >
                            <path d="M12 4v16M4 12h16" />
                          </svg>
                          <svg
                            className="rw__i-check"
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                            focusable="false"
                          >
                            <path d="M4.5 12.5l5 5L19.5 7" />
                          </svg>
                          <svg
                            className="rw__i-spin"
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            aria-hidden="true"
                            focusable="false"
                          >
                            <path d="M12 3a9 9 0 1 1-9 9" />
                          </svg>
                        </button>

                        <div
                          className="rw__picker"
                          id={pickerId}
                          data-rw-picker
                          data-rw-variants={variantsJson}
                          hidden
                        >
                          <div className="rw__picker-head">
                            <span className="rw__picker-thumb" aria-hidden="true">
                              <img
                                src={look.thumbImage}
                                loading="lazy"
                                decoding="async"
                                alt=""
                                width={160}
                                height={200}
                              />
                            </span>
                            <span className="rw__picker-meta">
                              <span className="rw__picker-title">{look.name}</span>
                              <span className="rw__picker-price">
                                {formatEGP(look.price)}
                              </span>
                            </span>
                            <button
                              type="button"
                              className="rw__picker-close"
                              data-rw-pick-close
                              aria-label="إغلاق"
                            >
                              <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                aria-hidden="true"
                                focusable="false"
                              >
                                <path d="M5 5l14 14M19 5L5 19" />
                              </svg>
                            </button>
                          </div>

                          <fieldset className="rw__opt">
                            <legend className="rw__opt-name">اختر المقاس</legend>
                            <div className="rw__opt-values">
                              {look.sizes.map((sz, szIdx) => (
                                <label className="rw__pill" key={sz}>
                                  <input
                                    type="radio"
                                    name={radioName}
                                    value={sz}
                                    data-rw-option="0"
                                    defaultChecked={szIdx === 0}
                                  />
                                  <span className="rw__pill-label">{sz}</span>
                                </label>
                              ))}
                            </div>
                          </fieldset>

                          <button type="button" className="rw__confirm" data-rw-confirm>
                            <span data-rw-confirm-label data-add="إضافة إلى الحقيبة">
                              إضافة إلى الحقيبة
                            </span>
                            <span className="rw__sr"> — {look.name}</span>
                          </button>
                        </div>
                      </li>
                    </ul>

                    <div className="rw__bundle has-rule">
                      <p className="rw__msg" data-rw-msg role="status" aria-live="polite" />
                      <div className="rw__bundle-row">
                        <div className="rw__bundle-copy">
                          <span className="rw__bundle-title">{look.name}</span>
                          <span className="rw__bundle-note">
                            {colorText} · المقاسات: {look.sizes.join(' / ')}
                          </span>
                        </div>
                        <div className="rw__bundle-price">
                          <strong>{formatEGP(look.price)}</strong>
                        </div>
                      </div>

                      <button type="button" className="rw__cta" data-rw-all>
                        <span className="rw__cta-add">أضف القطعة إلى الحقيبة</span>
                        <span className="rw__cta-m">
                          أضف إلى الحقيبة — {formatEGP(look.price)}
                        </span>
                        <span className="rw__cta-done">تمت الإضافة — عرض الحقيبة</span>
                        <svg
                          className="rw__i-arrow"
                          width="22"
                          height="12"
                          viewBox="0 0 26 14"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          focusable="false"
                        >
                          <path d="M25 7H1M7 1L1 7l6 6" />
                        </svg>
                        <svg
                          className="rw__i-spin"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          aria-hidden="true"
                          focusable="false"
                        >
                          <path d="M12 3a9 9 0 1 1-9 9" />
                        </svg>
                      </button>
                    </div>

                    <template data-rw-pieces-text>قطعة واحدة</template>
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    </runway-section>
  );
});
