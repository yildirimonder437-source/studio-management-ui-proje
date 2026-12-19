// Eğitmen listesini, eğitmen ekleme/düzenleme/silme ve ücret işlemlerini API’ye bağlar.
import { request } from '../api.js';

export function getTrainers(options) {
  return request('/api/trainers/getTrainers', options);
}

function toTrainerBody(values) {
  return { name: values.name.trim(), hourlyFee: Number(values.hourlyFee) };
}

export function createTrainer(values) {
  return request('/api/trainers/createTrainer', { method: 'POST', body: toTrainerBody(values) });
}

export function updateTrainer(trainerId, values) {
  return request(`/api/trainers/updateTrainer/${trainerId}`, { method: 'PUT', body: toTrainerBody(values) });
}

export function deleteTrainer(trainerId) {
  return request(`/api/trainers/deleteTrainer/${trainerId}`, { method: 'DELETE' });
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
