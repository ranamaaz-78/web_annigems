import { setCardStyle, useCardStyle } from './ProductCard';

// Floating A / B switch to compare the two product card designs on the real pages.
// Temporary: remove it (and the unused card) once a design is chosen.
export default function CardStyleSwitch() {
  const style = useCardStyle();
  return (
    <div className="card-switch" role="group" aria-label="Product card design">
      <span>Card design</span>
      {[
        ['a', 'A · Showcase'],
        ['b', 'B · Gilded Frame'],
      ].map(([id, label]) => (
        <button key={id} type="button" className={style === id ? 'on' : ''} aria-pressed={style === id} onClick={() => setCardStyle(id)}>
          {label}
        </button>
      ))}
    </div>
  );
}
