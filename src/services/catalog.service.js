// Salon ve ders türü isteklerini (listeleme, ekleme, düzenleme, silme) bir araya getirir.
import { request } from '../api.js';

// ---- Salonlar ----
export function getRooms(options) {
  return request('/api/rooms/getRooms', options);
}

export function getRoomById(roomId, options) {
  return request(`/api/rooms/getRoomById/${roomId}`, options);
}

function toRoomBody(values) {
  return { name: values.name.trim(), capacity: Number(values.capacity) };
}

export function createRoom(values) {
  return request('/api/rooms/createRoom', { method: 'POST', body: toRoomBody(values) });
}

export function updateRoom(roomId, values) {
  return request(`/api/rooms/updateRoom/${roomId}`, { method: 'PUT', body: toRoomBody(values) });
}

// Salona bağlı oturum varsa API 409 döndürür; mesaj arayüzde gösterilir.
export function deleteRoom(roomId) {
  return request(`/api/rooms/deleteRoom/${roomId}`, { method: 'DELETE' });
}

// Salonu silmeden önce oturumlarını başka salona taşır.
export function moveRoomSessions(roomId, targetRoomId) {
  return request(`/api/rooms/moveRoomSessions/${roomId}`, {
    method: 'PUT',
    body: { targetRoomId: Number(targetRoomId) },
  });
}

// ---- Ders türleri ----
export function getLessonTypes(options) {
  return request('/api/lesson-types/getLessonTypes', options);
}

export function createLessonType(values) {
  return request('/api/lesson-types/createLessonType', { method: 'POST', body: { name: values.name.trim() } });
}

export function updateLessonType(lessonTypeId, values) {
  return request(`/api/lesson-types/updateLessonType/${lessonTypeId}`, {
    method: 'PUT',
    body: { name: values.name.trim() },
  });
}

export function deleteLessonType(lessonTypeId) {
  return request(`/api/lesson-types/deleteLessonType/${lessonTypeId}`, { method: 'DELETE' });
}
