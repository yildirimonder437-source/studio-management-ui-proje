// Verilen başlığı ve sayıyı bir özet kartında gösterir; veri istemez.
import Icon from './Icon.jsx';
export default function StatCard({ label, value, icon, href, tone }) {
  return <a className={`stat-card ${tone}`} href={href}><div><span className="stat-label">{label}</span><strong className="stat-value">{value}</strong><span className="stat-caption">Kayıtlı {label.toLocaleLowerCase('tr-TR')}</span></div><span className="stat-icon"><Icon name={icon} size={26}/></span></a>;
}
