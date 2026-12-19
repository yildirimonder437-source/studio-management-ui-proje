// Tahsilat raporları. Toplamlar API'de hesaplanır; arayüz yalnızca gösterir.
import { request } from '../api.js';

export function getCollectionReport({ date } = {}, options) {
  const suffix = date ? `?date=${date}` : '';
  return request(`/api/reports/getCollectionReport${suffix}`, options);
}

export function getMonthlyReport({ months = 6, date } = {}, options) {
  const query = new URLSearchParams({ months: String(months) });
  if (date) query.set('date', date);
  return request(`/api/reports/getMonthlyReport?${query}`, options);
}
