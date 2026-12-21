// Genel bakış sayılarını ve bugünkü programı ayrı servislerden alır.
import { useState } from 'react';
import useResource from '../hooks/useResource.js';
import { dateLabel, money, studioDate } from '../api.js';
import { getDashboardSummary } from '../services/dashboard.service.js';
import { getTodaySessions } from '../services/session.service.js';
import { getCollectionReport } from '../services/report.service.js';
import { Resource } from '../components/Feedback.jsx';
import StatCard from '../components/StatCard.jsx';
import ScheduleTable from '../components/ScheduleTable.jsx';
import Icon from '../components/Icon.jsx';

// Salon filtresi yüklenmiş listeyi kullanır; yeniden istek göndermez.
function TodaySchedule({ sessions, selectedRoom, onRoomChange }) {
  const rooms = [...new Set(sessions.map((session) => session.room))];
  const room = rooms.includes(selectedRoom) ? selectedRoom : '';
  const visible = room ? sessions.filter((session) => session.room === room) : sessions;

  return <>
    <div className="schedule-controls">
      <label className="field">
        <span>Salona göre filtrele</span>
        <select value={room} onChange={(event) => onRoomChange(event.target.value)}>
          <option value="">Tüm salonlar</option>
          {rooms.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
      </label>
      <p className="schedule-count" aria-live="polite">
        {room ? `${visible.length} / ${sessions.length} oturum` : `${sessions.length} oturum`}
      </p>
    </div>
    <ScheduleTable sessions={visible} />
  </>;
}

// Tahsilat özeti: toplamlar API'de hesaplanır (Raporlar sayfasıyla aynı uç nokta).
const loadCollection = (options) => getCollectionReport({ date: studioDate() }, options);

function FinanceSummary({ data }) {
  const total = data.monthlyCollected + data.pendingAmount;
  const ratio = total > 0 ? Math.round((data.monthlyCollected / total) * 100) : 0;
  const cards = [
    ['Haftalık tahsilat', money(data.weeklyCollected), `${data.weeklyPaidCount} ödeme`, 'dues', 'collected'],
    ['Aylık tahsilat', money(data.monthlyCollected), `${data.monthlyPaidCount} ödeme`, 'chart', 'collected'],
    ['Bekleyen aidat', money(data.pendingAmount), `${data.pendingCount} kayıt ödeme bekliyor`, 'calendar', 'pending'],
  ];
  return <div className="finance-grid">
    {cards.map(([label, value, caption, icon, tone]) => <a key={label} className={`finance-card ${tone}`} href="#reports">
      <span className="finance-icon"><Icon name={icon} size={20} /></span>
      <span className="finance-label">{label}</span>
      <strong className="finance-value">{value}</strong>
      <small>{caption}</small>
    </a>)}
    <a className="finance-card ratio" href="#reports">
      <span className="finance-icon"><Icon name="check" size={20} /></span>
      <span className="finance-label">Tahsilat oranı</span>
      <strong className="finance-value">%{ratio}</strong>
      <span className="bar-track" aria-hidden="true"><span className="bar-fill" style={{ width: `${ratio}%` }} /></span>
      <small>Bu ay tahsil edilen / toplam</small>
    </a>
  </div>;
}

export default function HomePage() {
  const [selectedRoom, setSelectedRoom] = useState('');
  const summary = useResource(getDashboardSummary);
  const sessions = useResource(getTodaySessions);
  const collection = useResource(loadCollection);

  return <>
    <section className="studio-welcome" aria-labelledby="home-title">
      <div className="studio-welcome-copy">
        <p className="studio-kicker"><span /> {dateLabel(studioDate())}</p>
        <h1 id="home-title">Genel Bakış</h1>
        <p>Bugünün derslerini görün, yeni oturum planlayın ve üyelerinizi yönetin.</p>
        <div className="studio-actions">
          <a className="button studio-action-solid" href="#sessions/new"><Icon name="plus" size={18} /> Yeni oturum</a>
          <a className="button studio-action-outline" href="#members/new"><Icon name="member-add" size={18} /> Yeni üye</a>
        </div>
      </div>
      {/* Karşılama görseli: altın küre, cam Pilates halkası, ince yörünge ve ışık (yalnızca süs, ekran okuyucudan gizli) */}
      <svg className="studio-motion" viewBox="0 0 460 300" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="hero-glow" cx="64%" cy="46%" r="50%"><stop offset="0" stopColor="#a974ff" stopOpacity=".42" /><stop offset=".55" stopColor="#7c3aed" stopOpacity=".12" /><stop offset="1" stopColor="#7c3aed" stopOpacity="0" /></radialGradient>
          <radialGradient id="sphere" cx="34%" cy="28%" r="74%"><stop offset="0" stopColor="#fffbea" /><stop offset=".22" stopColor="#f6e4b2" /><stop offset=".5" stopColor="#e2c07d" /><stop offset=".8" stopColor="#8e6b2e" /><stop offset="1" stopColor="#2d1f0b" /></radialGradient>
          <radialGradient id="sphere-rim" cx="50%" cy="50%" r="50%"><stop offset=".82" stopColor="#c4a0ff" stopOpacity="0" /><stop offset="1" stopColor="#c4a0ff" stopOpacity=".55" /></radialGradient>
          <linearGradient id="ring-front" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#c4a0ff" stopOpacity=".55" /><stop offset=".45" stopColor="#f4dfa8" /><stop offset=".7" stopColor="#e2c07d" /><stop offset="1" stopColor="#8b5cf6" stopOpacity=".7" /></linearGradient>
          <linearGradient id="ring-back" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#8b5cf6" stopOpacity=".5" /><stop offset="1" stopColor="#3b1a6b" stopOpacity=".7" /></linearGradient>
          <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c4a0ff" stopOpacity=".22" /><stop offset="1" stopColor="#e2c07d" stopOpacity=".04" /></linearGradient>
          <radialGradient id="shadow" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#05020b" stopOpacity=".7" /><stop offset="1" stopColor="#05020b" stopOpacity="0" /></radialGradient>
          <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
        </defs>
        <rect width="460" height="300" fill="url(#hero-glow)" />
        <g stroke="#c4a0ff" strokeOpacity=".16">
          <ellipse cx="292" cy="150" rx="150" ry="150" />
          <ellipse cx="292" cy="150" rx="104" ry="104" strokeDasharray="2 7" />
          <path d="M140 290 452 22" />
        </g>
        <ellipse cx="292" cy="262" rx="118" ry="13" fill="url(#shadow)" />
        <rect x="222" y="82" width="136" height="136" rx="28" transform="rotate(38 290 150)" fill="url(#glass)" stroke="#f4dfa8" strokeOpacity=".28" />
        <g transform="rotate(-14 292 150)">
          <ellipse cx="292" cy="150" rx="146" ry="48" stroke="url(#ring-back)" strokeWidth="9" />
          <ellipse cx="292" cy="150" rx="146" ry="48" stroke="#8b5cf6" strokeOpacity=".35" strokeWidth="14" filter="url(#soft)" />
        </g>
        <g className="orb">
          <circle cx="292" cy="140" r="58" fill="#e2c07d" opacity=".35" filter="url(#soft)" />
          <circle cx="292" cy="140" r="52" fill="url(#sphere)" />
          <circle cx="292" cy="140" r="52" fill="url(#sphere-rim)" />
          <ellipse cx="274" cy="118" rx="17" ry="10" fill="#fff" fillOpacity=".4" transform="rotate(-30 274 118)" />
        </g>
        <g transform="rotate(-14 292 150)">
          <path d="M146 150A146 48 0 0 0 438 150" stroke="url(#ring-front)" strokeWidth="9" strokeLinecap="round" />
          <path d="M156 156A136 40 0 0 0 428 156" stroke="#fff" strokeOpacity=".35" strokeWidth="1.2" />
        </g>
        <circle cx="404" cy="62" r="3.5" fill="#f4dfa8" />
        <circle cx="404" cy="62" r="9" fill="#f4dfa8" opacity=".25" filter="url(#soft)" />
        <circle cx="186" cy="232" r="3" fill="#c4a0ff" />
        <circle cx="186" cy="232" r="8" fill="#c4a0ff" opacity=".3" filter="url(#soft)" />
      </svg>
    </section>

    <section aria-label="Stüdyo özeti" className="studio-overview">
      <Resource resource={summary}>{(data) => <div className="stats-grid">
        <StatCard label="Salon" value={data.rooms} icon="rooms" tone="purple" href="#rooms" />
        <StatCard label="Üye" value={data.members} icon="members" tone="blue" href="#members" />
        <StatCard label="Eğitmen" value={data.trainers} icon="trainers" tone="green" href="#trainers" />
      </div>}</Resource>
      <Resource resource={collection}>{(data) => <FinanceSummary data={data} />}</Resource>
    </section>

    <section className="panel schedule-panel" aria-labelledby="today-title">
      <div className="panel-heading">
        <div><span className="eyebrow">DERS PROGRAMI</span><h2 id="today-title">Bugünkü oturumlar</h2></div>
        <div className="schedule-actions">
          <button className="icon-button schedule-refresh" type="button" aria-label="Genel bakışı yenile" title="Genel bakışı yenile" onClick={() => { summary.reload(); sessions.reload(); collection.reload(); }}><Icon name="refresh" size={19} /></button>
          <a className="button secondary" href="#sessions">Tüm program <Icon name="arrow" size={16} /></a>
        </div>
      </div>
      <Resource resource={sessions} empty="Bugün için planlanmış ders yok. Yeni oturum ekleyebilir veya tüm programı açabilirsiniz.">
        {(data) => <TodaySchedule sessions={data} selectedRoom={selectedRoom} onRoomChange={setSelectedRoom} />}
      </Resource>
      <div className="panel-footnote">Saatler Türkiye saatine göre gösterilir.<span className="mobile-table-note"> Tabloyu yana kaydırabilirsiniz.</span></div>
    </section>
  </>;
}
