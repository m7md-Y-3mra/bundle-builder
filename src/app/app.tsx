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
        <main>
          <h1 className={styles.title}>Bundle Builder</h1>
        </main>
      </BundleProvider>
    </CatalogProvider>
  );
}
