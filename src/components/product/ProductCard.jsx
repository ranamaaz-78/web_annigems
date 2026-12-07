import { Link } from 'react-router-dom';
import { useShop } from '../../hooks/useShop';
import { usePricing } from '../../hooks/usePricing';
import { useWishlistToggle } from '../../hooks/useWishlistToggle';
import { formatPrice } from '../../utils/format';
import { HeartIcon } from '../common/Icons';

// Product card — "Showcase" tile: the photo sits in a boutique-window arch with a gold inner line and a spotlight,
// the badge hangs from the top of the arch, and the text is centred under a small gold divider.
// The whole tile opens the product page; the only control on it is the wishlist heart.
export default function ProductCard({ product, showCategory = false }) {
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
  const badge = outOfStock ? 'Sold out' : onSale ? `${off}% off` : product.badge;

  return (
    <article className={`pc${outOfStock ? ' oos' : ''}${second ? ' has-second' : ''}`}>
      <Link to={url} className="pc-link">
        <span className="pc-arch">
          <span className="pc-spot" aria-hidden="true" />
          <img className="pc-img" src={product.thumb || product.image} alt={product.name} loading="lazy" decoding="async" />
          {second && <img className="pc-img pc-img-2" src={second} alt="" loading="lazy" decoding="async" aria-hidden="true" />}
          <span className="pc-frame" aria-hidden="true" />
          <span className="pc-view" aria-hidden="true">
            View piece <i>→</i>
          </span>
        </span>
        {badge && <span className={`pc-badge${outOfStock ? ' oos' : onSale ? ' sale' : ''}`}>{badge}</span>}

        <span className="pc-text">
          {showCategory && <span className="pc-cat">{product.categoryName || product.category}</span>}
          <span className="pc-name">{product.name}</span>
          <span className="pc-rule" aria-hidden="true">
            <i />
          </span>
          <span className="pc-prices">
            <span className="pc-price">{formatPrice(price)}</span>
            {onSale && <s className="pc-orig">{formatPrice(was)}</s>}
            {isB2B && <span className="b2b-tag">B2B</span>}
          </span>
          {product.reviews > 0 && (
            <span className="pc-rate">
              ★ {product.rating.toFixed(1)} · {product.reviews} reviews
            </span>
          )}
        </span>
      </Link>

      <button
        type="button"
        className={`pc-heart${wished ? ' on' : ''}`}
        onClick={() => toggleWishlist(product.id)}
        aria-label={wished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
        aria-pressed={wished}
      >
        <HeartIcon size={15} />
      </button>
    </article>
  );
}
