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
      {/* Karşılama görseli: cam Pilates halkası, altın küre ve ince çizgiler (yalnızca süs, ekran okuyucudan gizli) */}
      <svg className="studio-motion" viewBox="0 0 440 280" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="hero-glow" cx="62%" cy="46%" r="48%"><stop offset="0" stopColor="#e3cc9b" stopOpacity=".32" /><stop offset="1" stopColor="#e3cc9b" stopOpacity="0" /></radialGradient>
          <linearGradient id="ring-front" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fbf3e2" /><stop offset=".45" stopColor="#d9bd86" /><stop offset="1" stopColor="#7d5a30" /></linearGradient>
          <linearGradient id="ring-back" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6d5634" /><stop offset="1" stopColor="#2b241a" /></linearGradient>
          <radialGradient id="sphere" cx="36%" cy="32%" r="70%"><stop offset="0" stopColor="#fff6e2" /><stop offset=".35" stopColor="#e2c58f" /><stop offset=".75" stopColor="#9c7540" /><stop offset="1" stopColor="#4d3a22" /></radialGradient>
          <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".22" /><stop offset="1" stopColor="#fff" stopOpacity=".03" /></linearGradient>
          <radialGradient id="shadow" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#000" stopOpacity=".45" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        </defs>
        <rect width="440" height="280" fill="url(#hero-glow)" />
        <g stroke="#e3cc9b" strokeOpacity=".16">
          <circle cx="270" cy="140" r="118" />
          <circle cx="270" cy="140" r="86" strokeDasharray="2 6" />
          <path d="M120 250 410 34M150 262 438 70" />
        </g>
        <ellipse cx="270" cy="236" rx="110" ry="14" fill="url(#shadow)" />
        <rect x="178" y="62" width="150" height="150" rx="18" transform="rotate(24 253 137)" fill="url(#glass)" stroke="#fff" strokeOpacity=".28" />
        <g transform="rotate(-16 270 140)">
          <ellipse cx="270" cy="140" rx="132" ry="54" stroke="url(#ring-back)" strokeWidth="15" />
        </g>
        <circle cx="282" cy="132" r="46" fill="url(#sphere)" />
        <ellipse cx="268" cy="114" rx="16" ry="9" fill="#fff" fillOpacity=".35" transform="rotate(-28 268 114)" />
        <g transform="rotate(-16 270 140)">
          <path d="M138 140A132 54 0 0 0 402 140" stroke="url(#ring-front)" strokeWidth="15" strokeLinecap="round" />
          <path d="M146 146A124 46 0 0 0 394 146" stroke="#fff" strokeOpacity=".45" strokeWidth="1.5" />
          <rect x="128" y="124" width="22" height="34" rx="8" fill="#2b2620" stroke="#e3cc9b" strokeOpacity=".6" />
          <rect x="390" y="124" width="22" height="34" rx="8" fill="#2b2620" stroke="#e3cc9b" strokeOpacity=".6" />
        </g>
        <circle cx="356" cy="70" r="5" fill="#e3cc9b" />
        <circle cx="160" cy="64" r="2.5" fill="#fbf3e2" fillOpacity=".7" />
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
