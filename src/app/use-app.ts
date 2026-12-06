import { useEffect, useState } from "react";
import { fetchCatalog } from "../api";
import type { LoadState } from "./app.types";

export function useApp(): LoadState {
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    let ignore = false;

    void fetchCatalog().then(
      (catalog) => {
        if (!ignore) setState({ status: "ready", catalog });
      },
      () => {
        if (!ignore) setState({ status: "error" });
      },
    );

    return () => {
      ignore = true;
    };
  }, []);

  return state;
}
