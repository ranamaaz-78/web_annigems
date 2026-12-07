import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api, errorText } from '../../api/client';
import { major } from '../../api/mappers';
import { GOLD_RATE } from '../../data/site';
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/gsap';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { usePricing } from '../../hooks/usePricing';
import { useShop } from '../../hooks/useShop';
import { useUI } from '../../hooks/useUI';
import { formatPrice } from '../../utils/format';
import CustomizeStep from './CustomizeStep';
import MountingStep from './MountingStep';
import { comboImage, gemstones, mountings, offersStone } from './studioData';

// The design is also kept for the browser session: the browser's back button returns to an older URL
// (step 1, before the stone was picked), and Continue must bring the stone and size back.
const DRAFT_KEY = 'aani-ring-design';
const readDraft = () => {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT_KEY)) || {};
  } catch {
    return {};
  }
};
const saveDraft = (next) => {
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ ...readDraft(), ...next }));
  } catch {
    // storage unavailable: the URL still holds the design
  }
};

const STEPS = [
  { id: 'mounting', label: 'Mounting', hint: 'Choose the setting' },
  { id: 'customize', label: 'Gemstone & size', hint: 'Make it yours' },
];

// Design Your Ring in two steps: 1) pick a mounting, 2) pick the gemstone and size with a live preview and
// price. Everything lives in the URL (?step=&ring=&stone=&size=), so the back button, a refresh or a shared
// link all keep the design. Choosing a different mounting clears the stone and size so step 2 starts fresh.
export default function ConfiguratorPage() {
  const { addToCart } = useShop();
  const { showToast, openCart } = useUI();
  const { isB2B, configPrice, ringPercent } = usePricing();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const phone = useMediaQuery('(max-width: 960px)');
  const root = useRef(null);

  const list = useMemo(() => mountings(), []);
  const stones = useMemo(() => gemstones(), []);

  const ring = list.find((r) => r.slug === params.get('ring')) ?? null;
  const wantedStone = stones.find((s) => s.slug === params.get('stone')) ?? null;
  const stone = offersStone(ring, wantedStone) ? wantedStone : null; // remembered even if this mounting lacks it
  const sizeParam = params.get('size');
  const size = ring && sizeParam && ring.sizes.includes(sizeParam) ? sizeParam : null;
  const step = params.get('step') === 'customize' && ring ? 'customize' : 'mounting';

  const [added, setAdded] = useState(false);

  // Choices replace the history entry (and keep the scroll); moving between steps adds one, so the
  // browser's back button returns to step 1.
  const update = (next, { push = false } = {}) => {
    setAdded(false);
    const { step: _step, ...choices } = next; // eslint-disable-line no-unused-vars
    saveDraft(choices);
    setParams(
      (prev) => {
        const p = new URLSearchParams(prev);
        Object.entries(next).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
        return p;
      },
      push ? {} : { replace: true, state: { keepScroll: true } },
    );
  };

  // A different mounting starts the stone and size afresh; picking the same one again keeps them.
  const selectMounting = (m) => {
    const current = ring?.slug || readDraft().ring;
    update(m.slug === current ? { ring: m.slug } : { ring: m.slug, stone: null, size: null });
  };
  const remembered = readDraft();
  const goCustomize = () => {
    if (!ring) return;
    update({ step: 'customize', stone: params.get('stone') || remembered.stone, size: params.get('size') || remembered.size }, { push: true });
  };
  const goMounting = () => update({ step: null }, { push: true });

  // ── live price (today's gold rate). Size never changes it; the first size is sent until one is picked.
  const [live, setLive] = useState(null);
  const [error, setError] = useState('');
  const priceSize = size ?? ring?.sizes?.[0];
  useEffect(() => {
    if (!ring || !stone || !priceSize) return undefined;
    let cancelled = false;
    api('configurator/price', { method: 'POST', body: { ring_id: ring.id, stone_id: stone.id, size: String(priceSize) } })
      .then(({ data: d }) => {
        if (cancelled) return;
        setError('');
        setLive({
          key: `${ring.id}-${stone.id}`,
          gold: major(d.gold_value),
          craft: major(d.craft_fee),
          stone: major(d.stone_price),
          total: major(d.total),
          retailTotal: d.retail_total ? major(d.retail_total) : major(d.total),
          perOz: d.gold_rate?.per_oz ? major(d.gold_rate.per_oz) : null,
          delivery: d.delivery_text,
        });
      })
      .catch((err) => !cancelled && setError(errorText(err)));
    return () => {
      cancelled = true;
    };
  }, [ring?.id, stone?.id, priceSize]); // eslint-disable-line react-hooks/exhaustive-deps

  const fresh = live && ring && stone && live.key === `${ring.id}-${stone.id}` ? live : null;
  const price = useMemo(() => {
    if (!ring) return null;
    const gold = fresh?.gold ?? ring.goldValue;
    const craft = fresh?.craft ?? ring.craftFee;
    const gem = stone ? (fresh?.stone ?? stone.gemPrice) : 0;
    const retail = fresh?.retailTotal ?? gold + craft + gem;
    return { gold, craft, gem, retail, total: fresh?.total ?? configPrice(retail) };
  }, [ring, stone, fresh, configPrice]);
  const perOz = fresh?.perOz ?? GOLD_RATE.perOz;
  const shownError = stone ? error : '';

  const ready = Boolean(ring && stone && size && !shownError);
  const cta = !stone ? 'Choose a gemstone' : !size ? 'Select your ring size' : added ? '✓ Added · View bag' : `Add to Bag · ${formatPrice(price.total)}`;

  const scrollTo = (sel) => document.querySelector(sel)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  const onCta = () => {
    if (added) return openCart();
    if (!stone) return scrollTo('#cz-gem');
    if (!size) return scrollTo('#cz-size');
    const key = `conf-${ring.id}-${stone.id}-${size}`;
    addToCart({
      key,
      id: key,
      kind: 'config',
      ringId: ring.id,
      stoneId: stone.id,
      name: `${ring.name} x ${stone.name}`,
      subtitle: `Custom ${ring.setting} + ${stone.name}`,
      price: price.total,
      image: comboImage(ring, stone),
      meta: { size, stone: stone.name, ring: ring.name },
    });
    setAdded(true);
    if (!phone) showToast(`${ring.name} with ${stone.name} added to your bag`);
    return undefined;
  };
  const restart = () => {
    setAdded(false);
    try {
      sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      // nothing saved
    }
    navigate('/design-your-ring');
  };

  // Step change: the new step's pieces rise in.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from('.st-anim > *', { opacity: 0, y: 28, duration: 0.7, stagger: 0.08, ease: 'expo.out', clearProps: 'all' });
    },
    { scope: root, dependencies: [step] },
  );

  const stepIndex = step === 'mounting' ? 0 : 1;
  // What step 2 holds, also while the visitor is back on step 1.
  const pickedStone = stone || (step === 'mounting' ? stones.find((s) => s.slug === (params.get('stone') || remembered.stone)) : null);
  const pickedSize = size || (step === 'mounting' ? params.get('size') || remembered.size : null);
  const fromAll = list.length ? Math.min(...list.map((m) => m.fromPrice)) : 0;

  return (
    <div className={`st st-${step}`} ref={root}>
      <header className="st-head">
        <div className="st-intro">
          <p className="st-eyebrow">Bespoke atelier</p>
          <h1 className="st-title">
            Design your <em>own ring</em>
          </h1>
          <p className="st-lead">
            {step === 'mounting'
              ? 'Begin with the setting. Every mounting is cast in solid gold and finished by hand.'
              : 'Now the heart of it: choose your gemstone and size. The preview and price update as you go.'}
          </p>
        </div>
        <ol className="st-steps" aria-label="Steps">
          {STEPS.map((s, i) => {
            const done = i < stepIndex || (i === 0 && ring);
            const current = i === stepIndex;
            const disabled = i === 1 && !ring;
            return (
              <li key={s.id} className={`${current ? 'cur' : ''}${done ? ' done' : ''}`}>
                <button type="button" disabled={disabled || current} onClick={i === 0 ? goMounting : goCustomize} aria-current={current ? 'step' : undefined}>
                  <span className="st-step-n">{done && !current ? '✓' : `0${i + 1}`}</span>
                  <span className="st-step-t">
                    <b>{s.label}</b>
                    <small>{i === 0 && ring ? ring.name : i === 1 && pickedStone ? [pickedStone.name, pickedSize && `US ${pickedSize}`].filter(Boolean).join(' · ') : s.hint}</small>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </header>

      <div className="st-anim" key={step}>
        {step === 'mounting' ? (
          <MountingStep list={list} selected={ring} onSelect={selectMounting} configPrice={configPrice} />
        ) : (
          <CustomizeStep
            ring={ring}
            stone={stone}
            size={size}
            stones={stones}
            onStone={(s) => update({ stone: s.slug })}
            onSize={(v) => update({ size: v })}
            onChangeMounting={goMounting}
            price={price}
            perOz={perOz}
            isB2B={isB2B}
            ringPercent={ringPercent}
            error={shownError}
            ready={ready}
            added={added}
            cta={cta}
            onCta={onCta}
            restart={restart}
            delivery={fresh?.delivery || ring.deliveryText}
          />
        )}
      </div>

      {/* Bottom action bar: step 1 always; step 2 on phones (the summary card holds the button on desktop). */}
      {step === 'mounting' && list.length > 0 && (
        <div className={`st-bar${ring ? ' on' : ''}`}>
          <div className="st-bar-info">
            {ring ? (
              <>
                <img src={ring.thumb} alt="" />
                <span>
                  <small>{[ring.metal, ring.setting].filter(Boolean).join(' · ')}</small>
                  <b>{ring.name}</b>
                </span>
              </>
            ) : (
              <span>
                <small>Rings from</small>
                <b>{formatPrice(configPrice(fromAll))}</b>
              </span>
            )}
          </div>
          <button type="button" className="btn-gold st-next" onClick={goCustomize} disabled={!ring}>
            {ring ? 'Continue' : 'Select a mounting'} <i aria-hidden="true">→</i>
          </button>
        </div>
      )}
      {step === 'customize' && phone && (
        <div className="st-bar on">
          <div className="st-bar-info">
            <span>
              <small>{stone ? 'Total' : 'Mounting'}</small>
              <b>{formatPrice(price.total)}</b>
            </span>
          </div>
          <button type="button" className={`btn-gold st-next${added ? ' done' : ''}`} onClick={onCta} disabled={Boolean(shownError)}>
            {!stone ? 'Choose gemstone' : !size ? 'Choose size' : added ? '✓ View bag' : 'Add to Bag'}
          </button>
        </div>
      )}
    </div>
  );
}
