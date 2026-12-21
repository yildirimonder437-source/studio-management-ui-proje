// Kenar menünün altında API (ve arkasındaki Supabase) bağlantısının durumunu gösterir.
// Ayrı bir istek yazmaz: Genel Bakış'ın kullandığı servis metodunu çağırır; tıklanınca yeniden dener.
import useResource from '../hooks/useResource.js';
import { API_URL } from '../api.js';
import { getDashboardSummary } from '../services/dashboard.service.js';

export default function ApiStatus() {
  const status = useResource(getDashboardSummary);
  const state = status.loading ? 'checking' : status.error ? 'down' : 'ok';
  const title = { checking: 'API kontrol ediliyor…', down: 'API’ye ulaşılamadı', ok: 'API bağlı' }[state];
  const host = API_URL.replace(/^https?:\/\//, '');

  return <button type="button" className={`api-status ${state}`} onClick={status.reload}
    title={status.error ? `${status.error.message} (Yeniden denemek için tıklayın)` : `${API_URL} · Supabase`}>
    <span className="status-dot" aria-hidden="true" />
    <span><strong role="status">{title}</strong><small>{state === 'down' ? 'Tekrar denemek için tıklayın' : `${host} · Supabase`}</small></span>
  </button>;
}
