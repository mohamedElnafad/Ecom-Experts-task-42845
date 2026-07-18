import { useStore } from "../context/StoreContext";
import { QuantityStepper } from "./QuantityStepper";
import type { Category } from "../data/types";

const CATEGORY_ORDER: { id: Category; label: string }[] = [
  { id: "cameras", label: "Cameras" },
  { id: "sensors", label: "Sensors" },
  { id: "accessories", label: "Accessories" },
  { id: "plan", label: "Plan" },
];

const SHIPPING_COMPARE = 5.99;

export function ReviewPanel() {
  const {
    reviewLines,
    subtotal,
    compareSubtotal,
    savings,
    setQty,
    getActiveVariant,
    setActiveVariant,
  } = useStore();

  const total = subtotal; // shipping is free, doesn't add to total
  const compareTotal = compareSubtotal + SHIPPING_COMPARE;
  const financing = (total / 12).toFixed(2);

  return (
    <div className="review-panel">
      <div>
        <div className="review-panel__intro">
          <p>Review</p>
          <h2>Your security system</h2>
          <p>
            Review your personalized protection system designed to keep what
            matters most safe.
          </p>
        </div>

        <div className="review-panel__lines">
          {CATEGORY_ORDER.map(({ id, label }) => {
            const lines = reviewLines.filter((l) => l.product.category === id);
            if (lines.length === 0) return null;
            return (
              <div className="review-panel__group" key={id}>
                <span className="review-panel__group-label">{label}</span>
                {lines.map((line) => (
                  <div className="review-line" key={line.key}>
                    <img
                      src={line.product.image}
                      alt=""
                      className="review-line__thumb"
                      loading="lazy"
                    />
                    <div className="review-line__name">
                      {line.product.title}
                      {line.variantLabel && (
                        <span className="review-line__variant">
                          {" "}
                          — {line.variantLabel}
                        </span>
                      )}
                    </div>
                    <QuantityStepper
                      qty={line.qty}
                      disabled={line.product.locked}
                      onChange={(next) => {
                        if (
                          line.variantId &&
                          getActiveVariant(line.product.id) !== line.variantId
                        ) {
                          setActiveVariant(line.product.id, line.variantId);
                        }
                        setQty(line.product.id, line.variantId, next);
                      }}
                    />
                    <div className="review-line__price">
                      {line.product.compareAtPrice != null && (
                        <span className="price price--compare">
                          ${(line.product.compareAtPrice * line.qty).toFixed(2)}
                        </span>
                      )}
                      <span className="price price--active">
                        {line.product.locked
                          ? "FREE"
                          : `$${line.lineTotal.toFixed(2)}${line.product.priceUnit ?? ""}`}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>

        <div className="review-panel__shipping">
          <img
            src="/assets/icons/carbon_delivery.svg"
            alt=""
            width={18}
            height={18}
          />
          <span>Fast Shipping</span>
          <div className="review-line__price">
            <span className="price price--compare">
              ${SHIPPING_COMPARE.toFixed(2)}
            </span>
            <span className="price price--active">FREE</span>
          </div>
        </div>
        <div />
      </div>
      <div>
        <div className="review-panel__guarantee">
          <img
            src="/assets/icons/guarantee-badge.png"
            alt="100% Wyze satisfaction guarantee"
            className="guarantee-badge"
          />
          <p>
            30-day hassle-free returns. If you're not totally in love with the
            product, we will refund you 100%.
          </p>
        </div>

        <div className="review-panel__totals">
          <div className="review-panel__price">
            <span className="review-panel__financing">
              as low as ${financing}/mo
            </span>
            <div className="review-panel__total-row">
              <span className="price price--compare">
                ${compareTotal.toFixed(2)}
              </span>
              <span className="price price--active price--total">
                ${total.toFixed(2)}
              </span>
            </div>
          </div>
          {savings > 0 && (
            <p className="review-panel__savings">
              Congrats! You're saving ${savings.toFixed(2)} on your security
              bundle!
            </p>
          )}
        </div>

        <button
          type="button"
          className="review-panel__checkout"
          onClick={() =>
            alert("Checkout is not implemented in this prototype.")
          }
        >
          Checkout
        </button>
        <a href="#" className="review-panel__save-later">
          Save my system for later
        </a>
      </div>
    </div>
  );
}
