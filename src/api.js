// Servislerin ortak istek adresini, JSON yanıtını ve hata mesajlarını yönetir.
export const API_URL = (import.meta.env?.VITE_API_URL || 'http://localhost:5050').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, status = 0, details = []) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export async function request(path, { method = 'GET', body, signal } = {}) {
  let response;
  try {
    // API'nin ana adresini servisten gelen yolla birleştirip isteği göndeririz.
    response = await fetch(`${API_URL}${path}`, {
      method,
      signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000),
      headers: body === undefined ? { Accept: 'application/json' } : { Accept: 'application/json', 'Content-Type': 'application/json' },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(method === 'GET'
      ? 'API’ye ulaşılamadı. API kapalı olabilir; bağlantıyı ve CORS ayarını kontrol edin.'
      : 'API yanıtı alınamadı. İşlem kaydedilmiş olabilir; yeniden göndermeden önce listeyi yenileyerek kontrol edin.');
  }
  // Silme işlemleri başarılı olunca API 204 No Content döndürür; gövde yoktur.
  if (response.status === 204) return null;
  // API'nin JSON yanıtını JavaScript'te kullanabileceğimiz veriye dönüştürürüz.
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    // 400: doğrulama hatası, 404: kayıt yok, 409: iş kuralı (ör. salona bağlı oturum var). Mesaj API'den gelir.
    const details = data?.errors ? Object.values(data.errors).flat() : [];
    throw new ApiError(data?.detail || data?.title || ({ 404: 'Kayıt veya endpoint bulunamadı.', 409: 'İşlem mevcut kayıtlarla çakışıyor.', 503: 'Veritabanına şu anda erişilemiyor.' }[response.status]) || 'API isteği tamamlanamadı.', response.status, details);
  }
  if (data === null) throw new ApiError('API beklenen JSON yanıtını döndürmedi.', response.status);
  return data;
}

// Bugünün tarihi, tarayıcının konumundan bağımsız olarak İstanbul saatine göre hesaplanır.
export function studioDate() {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const value = (key) => parts.find((part) => part.type === key).value;
  return `${value('year')}-${value('month')}-${value('day')}`;
}

export const money = (value) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(value);
export const dateLabel = (date) => new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long', timeZone: 'Europe/Istanbul' }).format(new Date(`${date}T12:00:00+03:00`));
export const shortDate = (date) => new Intl.DateTimeFormat('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Istanbul' }).format(new Date(`${date}T12:00:00+03:00`));
export const monthLabel = (period) => new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' }).format(new Date(`${period}-15T12:00:00+03:00`));
