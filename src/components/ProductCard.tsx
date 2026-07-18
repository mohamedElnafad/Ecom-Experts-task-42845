import type { Product } from "../data/types";
import { useStore } from "../context/StoreContext";
import { VariantSelector } from "./VariantSelector";
import { QuantityStepper } from "./QuantityStepper";

export function ProductCard({ product }: { product: Product }) {
  const { getActiveVariant, setActiveVariant, getQty, setQty } = useStore();

  const activeVariantId = product.variants
    ? getActiveVariant(product.id)
    : undefined;
  const qty = getQty(product.id, activeVariantId);
  const selected = qty > 0;

  return (
    <div className={`product-card ${selected ? "product-card--selected" : ""}`}>
      {product.badge && <span className="product-card__badge">{product.badge}</span>}
      <img
        src={product.image}
        alt={product.title}
        className="product-card__image"
        loading="lazy"
      />
      <div className="product-card__body">
        <h3 className="product-card__title">{product.title}</h3>
        {product.description && (
          <p className="product-card__description">
            {product.description}{" "}
            {product.learnMoreUrl && (
              <a
                href={product.learnMoreUrl}
                className="product-card__learn-more"
              >
                Learn More
              </a>
            )}
          </p>
        )}
        {product.variants && (
          <VariantSelector
            variants={product.variants}
            activeVariantId={activeVariantId}
            onSelect={(variantId) => setActiveVariant(product.id, variantId)}
          />
        )}
        <div className="product-card__footer">
          <QuantityStepper
            qty={qty}
            disabled={product.locked}
            onChange={(next) => setQty(product.id, activeVariantId, next)}
          />
          <div className="product-card__price">
            {product.compareAtPrice != null && (
              <span className="price price--compare">
                ${product.compareAtPrice.toFixed(2)}
              </span>
            )}
            <span className="price price--active">
              {product.locked
                ? "FREE"
                : `$${product.price.toFixed(2)}${product.priceUnit ?? ""}`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
