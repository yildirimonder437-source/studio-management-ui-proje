// Eğitmen listesini ve eğitmen ücreti işlemlerini API’ye bağlar.
import { request } from '../api.js';

export function getTrainers(options) {
  return request('/api/trainers/getTrainers', options);
}

export function getTrainerFee(trainerId, options) {
  return request(`/api/trainers/getTrainerFee/${trainerId}`, options);
}

export function updateTrainerFee(trainerId, hourlyFee) {
  return request(`/api/trainers/updateTrainerFee/${trainerId}`, {
    method: 'PUT',
    body: { hourlyFee: Number(hourlyFee) },
  });
}
