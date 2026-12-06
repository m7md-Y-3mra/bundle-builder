import clsx from "clsx";
import { Price } from "../../../price";
import { QuantityStepper } from "../../../quantity-stepper";
import { VariantChips } from "./components/variant-chips";
import styles from "./product-card.module.css";
import { useProductCard } from "./use-product-card";
import type { ProductCardProps } from "./product-card.types";

export function ProductCard(props: ProductCardProps) {
  const view = useProductCard(props);
  const { product } = view;

  return (
    <article className={clsx(styles.root, view.selected && styles.selected)}>
      <div className={clsx(styles.media, styles[view.imageClass])}>
        <img
          className={styles.image}
          src={product.image.src}
          alt={product.image.alt}
        />
        {product.badge !== undefined && (
          <span className={styles.badge}>{product.badge}</span>
        )}
      </div>
      <div className={styles.body}>
        <div className={styles.info}>
          <h3 className={styles.title}>{product.title}</h3>
          {(product.description !== undefined ||
            product.learnMoreUrl !== undefined) && (
            <p className={styles.desc}>
              {product.description}
              {product.description !== undefined &&
                product.learnMoreUrl !== undefined &&
                " "}
              {product.learnMoreUrl !== undefined && (
                <a
                  className={styles.link}
                  href={product.learnMoreUrl}
                  onClick={view.onLearnMoreClick}
                >
                  Learn More{" "}
                  <span className="visually-hidden">about {product.title}</span>
                </a>
              )}
            </p>
          )}
        </div>
        {view.chips && (
          <VariantChips
            productTitle={product.title}
            chips={view.chips}
            onSelect={view.selectVariant}
          />
        )}
        <div className={styles.footer}>
          <QuantityStepper
            variant="card"
            quantity={view.quantity}
            canIncrease={view.canIncrease}
            canDecrease={view.canDecrease}
            increaseLabel={view.increaseLabel}
            decreaseLabel={view.decreaseLabel}
            onIncrease={view.increase}
            onDecrease={view.decrease}
          />
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            billing={product.billing}
            layout="stacked"
          />
        </div>
      </div>
    </article>
  );
}
