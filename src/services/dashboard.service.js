// Genel Bakış kartlarının sayısal özetini API’den alır.
import { request } from '../api.js';

export function getDashboardSummary(options) {
  return request('/api/dashboard/getDashboardSummary', options);
}
