// Ders oturumlarını ve üye–oturum kayıtlarını okur, oluşturur, günceller ve siler.
import { request } from '../api.js';

export function getTodaySessions(options) {
  return request('/api/sessions/getTodaySessions', options);
}

export function getSessions({ date, roomId } = {}, options) {
  // Tarih veya salon seçilmişse adrese filtre olarak eklenir.
  const query = new URLSearchParams();
  if (date) query.set('date', date);
  if (roomId) query.set('roomId', roomId);
  const suffix = query.size ? `?${query}` : '';
  return request(`/api/sessions/getSessions${suffix}`, options);
}

export function getSessionById(id, options) {
  return request(`/api/sessions/getSessionById/${id}`, options);
}

// Formdaki saati ve numaraları API’nin beklediği biçime çevirir.
function toSessionBody(values) {
  return {
    date: values.date,
    time: values.time.replace(':', '.'),
    lessonTypeId: Number(values.lessonTypeId),
    roomId: Number(values.roomId),
    trainerId: Number(values.trainerId),
  };
}

export function createSession(values) {
  return request('/api/sessions/createSession', { method: 'POST', body: toSessionBody(values) });
}

export function updateSession(id, values) {
  return request(`/api/sessions/updateSession/${id}`, { method: 'PUT', body: toSessionBody(values) });
}

export function deleteSession(id) {
  return request(`/api/sessions/deleteSession/${id}`, { method: 'DELETE' });
}

// ---- Üye–oturum kayıtları (Ders Kayıtları) ----
export function getSessionBookings(sessionId, options) {
  return request(`/api/sessions/getSessionBookings/${sessionId}`, options);
}

export function getMemberBookings(memberId, options) {
  return request(`/api/sessions/getMemberBookings/${memberId}`, options);
}

export function createSessionBooking(sessionId, memberId) {
  return request('/api/sessions/createSessionBooking', {
    method: 'POST',
    body: { sessionId: Number(sessionId), memberId: Number(memberId) },
  });
}

// Yalnızca kayıt satırı silinir; üye ve oturum korunur.
export function deleteSessionBooking(bookingId) {
  return request(`/api/sessions/deleteSessionBooking/${bookingId}`, { method: 'DELETE' });
}
