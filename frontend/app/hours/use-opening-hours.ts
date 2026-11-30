import { useCallback, useEffect, useState } from "react";

import { loadOpeningHours, type OpeningHours } from "./hours-api";

type State = { status: "loading" } | { status: "error" } | { status: "ready"; hours: OpeningHours };

/**
 * Opening Hours for public pages, fetched after the page loads (ADR-0004): they live only in
 * the database, so there is no prerendered fallback. `retry` loads again after an error.
 */
export function useOpeningHours() {
  const [state, setState] = useState<State>({ status: "loading" });

  const load = useCallback(() => {
    let active = true;
    setState({ status: "loading" });
    loadOpeningHours()
      .then((hours) => {
        if (active) setState({ status: "ready", hours });
      })
      .catch(() => {
        if (active) setState({ status: "error" });
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(load, [load]);

  return { state, retry: load };
}
