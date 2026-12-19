// Aidat takibi: tüm üyelerin aidatlarını listeleme, ekleme, durum değiştirme ve silme.
import { request } from '../api.js';

export function getDues({ period, status } = {}, options) {
  const query = new URLSearchParams();
  if (period) query.set('period', period);
  if (status && status !== 'all') query.set('status', status);
  const suffix = query.size ? `?${query}` : '';
  return request(`/api/dues/getDues${suffix}`, options);
}

export function createDue(values) {
  return request('/api/dues/createDue', {
    method: 'POST',
    body: {
      memberId: Number(values.memberId),
      period: values.period,
      amount: Number(values.amount),
      isPaid: Boolean(values.isPaid),
    },
  });
}

// Ödendi ↔ bekliyor. Ödendi yapılınca API ödeme tarihini bugün olarak kaydeder.
export function updateDueStatus(memberId, period, isPaid) {
  return request(`/api/dues/updateDueStatus/${memberId}/${period}`, { method: 'PUT', body: { isPaid } });
}

export function deleteDue(memberId, period) {
  return request(`/api/dues/deleteDue/${memberId}/${period}`, { method: 'DELETE' });
}
