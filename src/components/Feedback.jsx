// Yükleme, hata, boş liste ve veri hazır durumlarını ekranda ayırır.
import Icon from './Icon.jsx';
import { navigation } from './Sidebar.jsx';
// Hata başlığı HTTP durum koduna göre seçilir; ayrıntılı neden API'nin mesajından gelir.
const errorTitles = {
  400: 'Form bilgilerini kontrol edin',
  404: 'Kayıt bulunamadı',
  409: 'İşlem yapılamadı',
};
export function ErrorMessage({ error, retry }) {
  if (!error) return null;
  return <div className="feedback error" role="alert"><strong>{errorTitles[error.status] || (error.status ? `İstek tamamlanamadı (${error.status})` : 'Bağlantı sorunu')}</strong><p>{error.message}</p>{error.details?.length > 0 && <ul>{error.details.map((text, i) => <li key={i}>{text}</li>)}</ul>}{retry && <button className="button secondary" onClick={retry}>Tekrar dene</button>}</div>;
}
export function Resource({ resource, children, empty = 'Henüz kayıt bulunmuyor.' }) {
  if (resource.loading) return <div className="feedback loading" role="status"><span className="spinner" /> Veriler yükleniyor…</div>;
  if (resource.error) return <ErrorMessage error={resource.error} retry={resource.reload} />;
  if (Array.isArray(resource.data) && resource.data.length === 0) return <div className="feedback empty" role="status"><strong>Kayıt bulunamadı</strong><p>{empty}</p></div>;
  return resource.data !== null ? children(resource.data) : null;
}
export function PageHeading({ title, description, children }) {
  // Başlığın simgesi, menüde aynı adı taşıyan bağlantının simgesinden alınır.
  const icon = navigation.find(([, label]) => label === title)?.[2];
  return <div className="page-heading"><div className="page-title">{icon && <span className="page-icon"><Icon name={icon} size={24} /></span>}<div><p className="eyebrow">STÜDYO YÖNETİMİ</p><h1>{title}</h1><p className="muted">{description}</p></div></div><div className="heading-actions">{children}</div></div>;
}
