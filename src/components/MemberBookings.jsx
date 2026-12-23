// Bir üyenin kayıtlı olduğu oturumları gösterir; yeni oturuma kaydeder veya yanlış kaydı kaldırır.
import { useCallback, useState } from 'react';
import { dateLabel, studioDate } from '../api.js';
import { createSessionBooking, deleteSessionBooking, getMemberBookings, getSessions } from '../services/session.service.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, Resource } from './Feedback.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import Icon from './Icon.jsx';

// Filtresiz tüm program; useResource için sabit (her render'da yeniden oluşmayan) fonksiyon.
const loadAllSessions = (options) => getSessions({}, options);

export default function MemberBookings({ memberId, memberName }) {
  // memberId, MemberRecordsPage'deki üye seçiminden (adres: #registrations/{id}) gelir.
  const loadBookings = useCallback((options) => getMemberBookings(memberId, options), [memberId]);
  const bookings = useResource(loadBookings);
  const sessions = useResource(loadAllSessions);
  const [sessionId, setSessionId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState('');
  const [removing, setRemoving] = useState(null);

  async function addBooking(event) {
    event.preventDefault();
    setError(null);
    setNotice('');
    if (!sessionId) {
      setError({ status: 400, message: 'Kaydetmek için bir oturum seçin.' });
      return;
    }
    setBusy(true);
    try {
      const saved = await createSessionBooking(sessionId, memberId);
      setNotice(`${saved.lesson} (${dateLabel(saved.date)} ${saved.time}) oturumuna kaydedildi.`);
      setSessionId('');
      bookings.reload();
      sessions.reload();
    } catch (failure) {
      setError(failure);
    } finally {
      setBusy(false);
    }
  }

  const bookedSessionIds = new Set((bookings.data || []).map((booking) => booking.sessionId));
  const today = studioDate();
  const upcoming = (sessions.data || []).filter((session) => session.date >= today && !bookedSessionIds.has(session.id));

  return (
    <section className="panel form-panel">
      <h2>Oturum kayıtları</h2>
      <p className="muted">Üyenin katılacağı belirli tarih ve saatteki oturumlar. Kaydı kaldırmak üyeyi veya oturumu silmez.</p>
      {notice && <p className="success" role="status">{notice}</p>}

      <form className="inline-form" onSubmit={addBooking} noValidate>
        <label className="field">
          <span>Yaklaşan oturuma kaydet</span>
          <select value={sessionId} onChange={(e) => { setSessionId(e.target.value); setError(null); }} disabled={busy || sessions.loading}>
            <option value="">Oturum seçin</option>
            {upcoming.map((session) => {
              const full = session.bookedCount >= session.capacity;
              return <option key={session.id} value={session.id} disabled={full}>
                {dateLabel(session.date)} {session.time} · {session.lesson} · {session.room} ({session.bookedCount}/{session.capacity}{full ? ' dolu' : ''})
              </option>;
            })}
          </select>
        </label>
        <button className="button primary" type="submit" disabled={busy}>
          <Icon name="plus" size={17} /> {busy ? 'Kaydediliyor…' : 'Kaydet'}
        </button>
      </form>
      <ErrorMessage error={error} />

      <Resource resource={bookings} empty="Bu üyenin henüz oturum kaydı yok.">
        {(data) => (
          <div className="table-scroll" role="region" aria-label="Üyenin oturum kayıtları" tabIndex="0">
            <table>
              <thead><tr><th>Tarih</th><th>Saat</th><th>Ders</th><th>Salon</th><th><span className="sr-only">İşlem</span></th></tr></thead>
              <tbody>
                {data.map((booking) => (
                  <tr key={booking.id}>
                    <td data-label="Tarih">{dateLabel(booking.date)}</td>
                    <td data-label="Saat"><span className="time-pill">{booking.time}</span></td>
                    <td className="lesson-name" data-label="Ders">{booking.lesson}</td>
                    <td data-label="Salon">{booking.room}</td>
                    <td>
                      <button className="text-button danger" onClick={() => { setRemoving(booking); setNotice(''); }}
                        aria-label={`${booking.lesson} ${booking.time} kaydını kaldır`}>
                        Kaydı kaldır
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Resource>

      {removing && (
        <ConfirmDialog
          title="Oturum kaydı kaldırılsın mı?"
          confirmLabel="Kaydı kaldır"
          busyLabel="Kaldırılıyor…"
          onConfirm={() => deleteSessionBooking(removing.id)}
          onClose={(done) => {
            if (done) {
              setNotice('Oturum kaydı kaldırıldı.');
              bookings.reload();
              sessions.reload();
            }
            setRemoving(null);
          }}
        >
          <p><strong>{memberName}</strong> · {removing.lesson}, {dateLabel(removing.date)} {removing.time} ({removing.room})</p>
          <p className="muted">Yalnızca bu üye–oturum kaydı silinir. Üye, oturum ve diğer kayıtlar korunur.</p>
        </ConfirmDialog>
      )}
    </section>
  );
}
