import { Builder } from "../components/builder";
import { ReviewPanel } from "../components/review-panel";
import { BundleProvider, CatalogProvider } from "../state";
import styles from "./app.module.css";
import { useApp } from "./use-app";

export function App() {
  const state = useApp();

  if (state.status === "loading") {
    return <p role="status">Loading your security system…</p>;
  }

  if (state.status === "error") {
    return (
      <p role="alert">We couldn't load the products. Please reload the page.</p>
    );
  }

  return (
    <CatalogProvider catalog={state.catalog}>
      <BundleProvider>
        <main className={styles.page}>
          <h1 className={styles.heading}>{state.catalog.settings.pageTitle}</h1>
          <Builder />
          <ReviewPanel />
        </main>
      </BundleProvider>
    </CatalogProvider>
  );
}
