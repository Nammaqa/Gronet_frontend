/**
 * useSave — reusable save/bookmark hook
 *
 * Works in two modes:
 *   API mode  – when contentSlug is truthy, calls the backend save/unsave endpoints
 *   Local mode – when contentSlug is falsy (dummy data), state is local only
 *
 * Usage:
 *   const { saved, loading, toggle } = useSave({ contentSlug, contentType });
 */
import { useState } from "react";
import { saveContent, unsaveContent } from "../services/api";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isValidUUID = (id) => id && UUID_RE.test(String(id));

export function useSave({ contentSlug, contentType, initialSaved = false }) {
  const [saved, setSaved] = useState(initialSaved);
  const [loading, setLoading] = useState(false);

  // Use API only when we have a real UUID slug
  const hasRealSlug = isValidUUID(contentSlug);

  const toggle = async () => {
    const next = !saved;
    setSaved(next); // optimistic

    if (!hasRealSlug) return; // local-only for dummy data

    setLoading(true);
    try {
      if (next) {
        await saveContent({ contentSlug: String(contentSlug), contentType });
      } else {
        await unsaveContent({ contentSlug: String(contentSlug), contentType });
      }
    } catch {
      // roll back on failure
      setSaved(!next);
    } finally {
      setLoading(false);
    }
  };

  return { saved, loading, toggle };
}
