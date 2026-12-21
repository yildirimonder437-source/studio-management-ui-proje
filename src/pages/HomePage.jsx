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
  return <a className="finance-strip" href="#reports" aria-label="Tahsilat özeti, Raporlar sayfasını aç">
    <div className="finance-item"><span>Bu hafta tahsilat</span><strong>{money(data.weeklyCollected)}</strong><small>{data.weeklyPaidCount} ödeme</small></div>
    <div className="finance-item"><span>Bu ay tahsilat</span><strong>{money(data.monthlyCollected)}</strong><small>{data.monthlyPaidCount} ödeme</small></div>
    <div className="finance-item pending"><span>Bekleyen aidat</span><strong>{money(data.pendingAmount)}</strong><small>{data.pendingCount} kayıt</small></div>
    <div className="finance-item finance-ratio">
      <span>Tahsilat oranı</span><strong>%{ratio}</strong>
      <span className="bar-track" aria-hidden="true"><span className="bar-fill" style={{ width: `${ratio}%` }} /></span>
    </div>
  </a>;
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
      <svg className="studio-motion" viewBox="0 0 420 236" fill="none" aria-hidden="true">
        <defs><pattern id="studio-grid" width="23" height="23" patternUnits="userSpaceOnUse"><path d="M23 0H0v23" stroke="#e4ecd9" strokeOpacity=".24" /></pattern></defs>
        <path fill="url(#studio-grid)" opacity=".48" d="M0 0h420v236H0z" />
        <circle cx="298" cy="116" r="86" fill="#e6a88b" />
        <circle cx="298" cy="116" r="72" stroke="#213b2e" strokeOpacity=".55" strokeDasharray="3 7" />
        <path d="M12 189c55 0 95-4 136-37 39-32 58-99 111-113 60-16 135 35 163 78" stroke="#f4f2dd" strokeWidth="2.4" />
        <path d="M19 213c104-6 123-32 153-64 43-47 76-67 117-68 55-1 99 23 131 48" stroke="#f4f2dd" strokeWidth="1.4" strokeOpacity=".69" />
        <path d="M66 231c67-11 110-32 133-60 29-35 52-54 96-48 26 3 89 28 125 51" stroke="#f4f2dd" strokeWidth="1.4" strokeOpacity=".65" />
        <circle cx="148" cy="152" r="5" fill="#f4f2dd" stroke="#20382d" strokeWidth="2" />
        <path d="M298 101v30m-15-15h30" stroke="#213b2e" strokeWidth="1.4" />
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
