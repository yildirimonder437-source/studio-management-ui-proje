// Seçilen oturuma kayıtlı üyeleri listeler; üye ekler veya yanlış kaydı kaldırır.
// Kaydı kaldırmak yalnızca üye–oturum kaydını siler: üye ve oturum korunur.
import { useCallback, useState } from 'react';
import { dateLabel, shortDate } from '../api.js';
import { getMembers } from '../services/member.service.js';
import { createSessionBooking, deleteSessionBooking, getSessionBookings } from '../services/session.service.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, Resource } from './Feedback.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import Icon from './Icon.jsx';

export default function SessionParticipants({ session, onChanged, onClose }) {
  // session.id, Ders Programı tablosunda tıklanan satırdan gelir (SessionsPage → selected).
  const loadBookings = useCallback((options) => getSessionBookings(session.id, options), [session.id]);
  const bookings = useResource(loadBookings);
  const members = useResource(getMembers);
  const [memberId, setMemberId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState('');
  const [removing, setRemoving] = useState(null);

  async function addMember(event) {
    event.preventDefault();
    setError(null);
    setNotice('');
    if (!memberId) {
      setError({ status: 400, message: 'Oturuma eklemek için bir üye seçin.' });
      return;
    }
    setBusy(true);
    try {
      const saved = await createSessionBooking(session.id, memberId);
      setNotice(`${saved.memberName} oturuma eklendi.`);
      setMemberId('');
      bookings.reload();
      onChanged();
    } catch (failure) {
      setError(failure);
    } finally {
      setBusy(false);
    }
  }

  const bookedIds = new Set((bookings.data || []).map((booking) => booking.memberId));
  const bookedCount = bookings.data?.length ?? session.bookedCount;

  return (
    <section className="panel form-panel" aria-labelledby="participants-title">
      <div className="panel-title-row">
        <div>
          <span className="eyebrow">OTURUM KATILIMCILARI</span>
          <h2 id="participants-title">{session.lesson} · {dateLabel(session.date)} {session.time}</h2>
          <p className="muted">{session.room} · {session.trainer} · Doluluk {bookedCount}/{session.capacity}</p>
        </div>
        <button type="button" className="icon-button" aria-label="Katılımcı panelini kapat" onClick={onClose}><Icon name="close" /></button>
      </div>
      {notice && <p className="success" role="status">{notice}</p>}

      <form className="inline-form" onSubmit={addMember} noValidate>
        <label className="field">
          <span>Oturuma üye ekle</span>
          <select value={memberId} onChange={(e) => { setMemberId(e.target.value); setError(null); }} disabled={busy || members.loading}>
            <option value="">Üye seçin</option>
            {(members.data || []).filter((member) => !bookedIds.has(member.id)).map((member) => (
              <option key={member.id} value={member.id}>{member.name} · #{member.id}</option>
            ))}
          </select>
        </label>
        <button className="button primary" type="submit" disabled={busy || bookedCount >= session.capacity}>
          <Icon name="plus" size={17} /> {busy ? 'Ekleniyor…' : bookedCount >= session.capacity ? 'Oturum dolu' : 'Ekle'}
        </button>
      </form>
      <ErrorMessage error={error} />

      <Resource resource={bookings} empty="Bu oturuma henüz kayıtlı üye yok.">
        {(data) => (
          <div className="table-scroll" role="region" aria-label="Katılımcı listesi" tabIndex="0">
            <table>
              <thead><tr><th>Üye</th><th>Üye no</th><th>Kayıt tarihi</th><th><span className="sr-only">İşlem</span></th></tr></thead>
              <tbody>
                {data.map((booking) => (
                  <tr key={booking.id}>
                    <td className="lesson-name" data-label="Üye">{booking.memberName}</td>
                    <td data-label="Üye no">#{booking.memberId}</td>
                    <td data-label="Kayıt tarihi">{shortDate(booking.createdAt.slice(0, 10))}</td>
                    <td>
                      <button className="text-button danger" onClick={() => { setRemoving(booking); setNotice(''); }}
                        aria-label={`${booking.memberName} kaydını bu oturumdan kaldır`}>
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
              setNotice(`${removing.memberName} bu oturumdan çıkarıldı.`);
              bookings.reload();
              onChanged();
            }
            setRemoving(null);
          }}
        >
          <p><strong>{removing.memberName}</strong> (#{removing.memberId}) bu oturumdan çıkarılacak.</p>
          <p className="muted">Yalnızca bu kayıt silinir. Üye, oturum ve üyenin diğer kayıtları korunur.</p>
        </ConfirmDialog>
      )}
    </section>
  );
}
