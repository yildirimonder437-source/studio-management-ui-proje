// Servisi çalıştırır, dönen veriyi veya hatayı saklar, veriyi yeniler.
import { useEffect, useState } from 'react';

export default function useResource(load) {
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState({
    load: null,
    revision: -1,
    loading: true,
    data: null,
    error: null,
  });

  useEffect(() => {
    if (!load) return;
    const controller = new AbortController();
    setState({ load, revision, loading: true, data: null, error: null });
    // Let React's development cleanup cancel the effect before a request starts.
    queueMicrotask(async () => {
      if (controller.signal.aborted) return;

      try {
        const data = await load({ signal: controller.signal });
        if (!controller.signal.aborted)
          setState({ load, revision, loading: false, data, error: null });
      } catch (error) {
        if (!controller.signal.aborted)
          setState({ load, revision, loading: false, data: null, error });
      }
    });
    // Sayfadan çıkınca veya yükleme değişince önceki istek iptal edilir.
    return () => controller.abort();
  }, [load, revision]);

  const current =
    load && state.load === load && state.revision === revision
      ? { loading: state.loading, data: state.data, error: state.error }
      : { loading: Boolean(load), data: null, error: null };
  return { ...current, reload: () => setRevision((v) => v + 1) };
}
