import { Link } from 'react-router-dom';
import { useShop } from '../../hooks/useShop';
import { usePricing } from '../../hooks/usePricing';
import { useWishlistToggle } from '../../hooks/useWishlistToggle';
import { formatPrice } from '../../utils/format';
import { HeartIcon } from '../common/Icons';

// OPTION B — "Gilded Frame": the photo fills the whole tile, four gold corner brackets frame it,
// the category runs vertically down the left edge, and name + price sit on a frosted glass plate
// at the bottom that lifts on hover to reveal the subtitle and rating. Only control: the wishlist heart.
export default function ProductCardB({ product, showCategory = false }) {
  const { isWishlisted } = useShop();
  const toggleWishlist = useWishlistToggle();
  const { productPrice } = usePricing();
  const { price, retail, isB2B } = productPrice(product);

  const outOfStock = !product.inStock;
  const url = `/product/${product.id}`;
  const wished = isWishlisted(product.id);
  const second = product.hoverThumb ?? product.hoverImage ?? product.gallery?.[1] ?? null;
  const was = isB2B ? retail : product.originalPrice;
  const onSale = Boolean(was && was > price);
  const off = onSale ? Math.round((1 - price / was) * 100) : 0;
  const badge = outOfStock ? 'Sold out' : onSale ? `−${off}%` : product.badge;

  return (
    <article className={`pcb${outOfStock ? ' oos' : ''}${second ? ' has-second' : ''}`}>
      <Link to={url} className="pcb-link">
        <img className="pcb-img" src={product.thumb || product.image} alt={product.name} loading="lazy" decoding="async" />
        {second && <img className="pcb-img pcb-img-2" src={second} alt="" loading="lazy" decoding="async" aria-hidden="true" />}
        <span className="pcb-shade" aria-hidden="true" />
        <span className="pcb-corners" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>

        {showCategory && <span className="pcb-cat">{product.categoryName || product.category}</span>}
        {badge && <span className={`pcb-badge${outOfStock ? ' oos' : onSale ? ' sale' : ''}`}>{badge}</span>}

        <span className="pcb-plate">
          <span className="pcb-name">{product.name}</span>
          <span className="pcb-more">
            <span className="pcb-more-in">
              {product.subtitle && <span className="pcb-sub">{product.subtitle}</span>}
              {product.reviews > 0 && (
                <span className="pcb-rate">
                  ★ {product.rating.toFixed(1)} <small>({product.reviews})</small>
                </span>
              )}
            </span>
          </span>
          <span className="pcb-row">
            <span className="pcb-prices">
              <span className="pcb-price">{formatPrice(price)}</span>
              {onSale && <s className="pcb-orig">{formatPrice(was)}</s>}
              {isB2B && <span className="b2b-tag">B2B</span>}
            </span>
            <span className="pcb-go" aria-hidden="true">
              →
            </span>
          </span>
        </span>
      </Link>

      <button
        type="button"
        className={`pcb-heart${wished ? ' on' : ''}`}
        onClick={() => toggleWishlist(product.id)}
        aria-label={wished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
        aria-pressed={wished}
      >
        <HeartIcon size={15} />
      </button>
    </article>
  );
}
