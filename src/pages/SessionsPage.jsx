// Ders programını filtreler; oturum ekler, düzenler, siler ve katılımcılarını yönetir.
import { useCallback, useState } from 'react';
import { dateLabel, studioDate } from '../api.js';
import { getLessonTypes, getRooms } from '../services/catalog.service.js';
import {
  createSession,
  deleteSession,
  getSessionById,
  getSessions,
  updateSession,
} from '../services/session.service.js';
import { getTrainers } from '../services/trainer.service.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm from '../components/EditForm.jsx';
import ScheduleTable from '../components/ScheduleTable.jsx';
import SessionParticipants from '../components/SessionParticipants.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Icon from '../components/Icon.jsx';

function SessionForm({ session, rooms, onSaved, onCancel }) {
  const lessons = useResource(getLessonTypes);
  const trainers = useResource(getTrainers);
  const initial = {
    date: session.date || studioDate(),
    time: session.time?.replace('.', ':') || '19:00',
    lessonTypeId: session.lessonTypeId || '',
    roomId: session.roomId || '',
    trainerId: session.trainerId || '',
  };
  return (
    <section className="panel form-panel">
      <h2>{session.id ? 'Oturumu düzenle' : 'Yeni oturum'}</h2>
      {session.id && (
        <p className="muted">Salonu değiştirerek oturumu başka salona taşıyabilirsiniz. Aynı saatte dolu salon veya eğitmen seçilirse API kaydı engeller.</p>
      )}
      <Resource resource={lessons} empty="Oturum eklemek için kayıtlı bir ders türü gerekiyor.">
        {(lessonOptions) => (
          <Resource resource={trainers} empty="Oturum eklemek için kayıtlı bir eğitmen gerekiyor.">
            {(trainerOptions) => (
              <EditForm
                initial={initial}
                fields={[
                  { name: 'date', label: 'Tarih', type: 'date', required: true, min: '0001-01-02', max: '9999-12-31' },
                  { name: 'time', label: 'Saat', type: 'time', required: true, step: 60 },
                  { name: 'lessonTypeId', label: 'Ders türü', type: 'select', required: true, options: lessonOptions },
                  {
                    name: 'roomId', label: 'Salon', type: 'select', required: true,
                    options: rooms.map((room) => ({ id: room.id, name: `${room.name} (kapasite ${room.capacity})` })),
                  },
                  { name: 'trainerId', label: 'Eğitmen', type: 'select', required: true, options: trainerOptions },
                ]}
                label={session.id ? 'Oturumu güncelle' : 'Oturumu ekle'}
                onCancel={onCancel}
                onSave={async (values) => {
                  const saved = await (session.id ? updateSession(session.id, values) : createSession(values));
                  onSaved(saved);
                }}
              />
            )}
          </Resource>
        )}
      </Resource>
    </section>
  );
}
// Düzenlemeden önce seçilen oturumun ayrıntıları alınır.
function ExistingSession({ id, ...props }) {
  const loadSession = useCallback((options) => getSessionById(id, options), [id]);
  const detail = useResource(loadSession);
  return (
    <Resource resource={detail}>{(data) => <SessionForm session={data} {...props} />}</Resource>
  );
}
// initialRoomId: Salonlar sayfasından "#sessions/room/{id}" bağlantısıyla gelen salon kimliği (App.jsx'te adresten okunur).
export default function SessionsPage({ startCreating = false, initialRoomId = '' }) {
  const [date, setDate] = useState(initialRoomId ? '' : studioDate());
  const [roomId, setRoomId] = useState(initialRoomId);
  const [editing, setEditing] = useState(startCreating ? {} : null);
  const [participantsOf, setParticipantsOf] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [notice, setNotice] = useState(
    initialRoomId ? 'Seçilen salonun tüm oturumları gösteriliyor. “Düzenle” ile oturumu başka salona taşıyabilirsiniz.' : '',
  );
  const rooms = useResource(getRooms);
  const loadSessions = useCallback(
    (options) => getSessions({ date, roomId }, options),
    [date, roomId],
  );
  const sessions = useResource(loadSessions);
  function onSaved(saved) {
    setDate(saved.date);
    setRoomId('');
    setEditing(null);
    setNotice('Oturum kaydedildi. Kaydın tarihindeki program gösteriliyor.');
    sessions.reload();
    rooms.reload();
  }
  return (
    <>
      <PageHeading
        title="Ders Programı"
        description="Oturumları planlayın, tarih ve salona göre görüntüleyin, katılımcıları yönetin."
      >
        <button className="button secondary" onClick={sessions.reload}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
        <button
          className="button primary"
          onClick={() => {
            setEditing({});
            setNotice('');
          }}
        >
          <Icon name="plus" size={18} />
          Yeni oturum
        </button>
      </PageHeading>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      <Resource
        resource={rooms}
        empty="Henüz salon bulunmuyor. Oturum oluşturmak için salon gerekiyor."
      >
        {(roomOptions) => (
          <>
            <section className="panel filter-panel">
              <label className="field">
                <span>Tarih filtresi</span>
                <input
                  type="date"
                  value={date}
                  min="0001-01-02"
                  max="9999-12-31"
                  onChange={(e) => setDate(e.target.value)}
                />
              </label>
              <label className="field">
                <span>Salon filtresi</span>
                <select value={roomId} onChange={(e) => setRoomId(e.target.value)}>
                  <option value="">Tüm salonlar</option>
                  {roomOptions.map((room) => (
                    <option key={room.id} value={room.id}>
                      {room.name}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="button secondary"
                onClick={() => {
                  setDate('');
                  setRoomId('');
                }}
              >
                Filtreleri temizle
              </button>
            </section>
            {editing &&
              (editing.id ? (
                <ExistingSession
                  key={editing.id}
                  id={editing.id}
                  rooms={roomOptions}
                  onSaved={onSaved}
                  onCancel={() => setEditing(null)}
                />
              ) : (
                <SessionForm
                  key="new"
                  session={{ date }}
                  rooms={roomOptions}
                  onSaved={onSaved}
                  onCancel={() => setEditing(null)}
                />
              ))}
          </>
        )}
      </Resource>
      {participantsOf && (
        <SessionParticipants
          key={participantsOf.id}
          session={participantsOf}
          onChanged={sessions.reload}
          onClose={() => setParticipantsOf(null)}
        />
      )}
      <section className="panel">
        <div className="panel-heading">
          <h2>Planlanan dersler</h2>
        </div>
        <Resource
          resource={sessions}
          empty="Seçilen filtrelere uygun ders bulunmuyor. Farklı bir tarih seçebilir veya filtreleri temizleyebilirsiniz."
        >
          {(data) => (
            <ScheduleTable
              sessions={data}
              showDate
              onEdit={(session) => {
                setEditing(session);
                setNotice('');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onParticipants={(session) => {
                setParticipantsOf(session);
                setNotice('');
              }}
              onDelete={(session) => {
                setDeleting(session);
                setNotice('');
              }}
            />
          )}
        </Resource>
      </section>
      {deleting && (
        <ConfirmDialog
          title="Oturum silinsin mi?"
          onConfirm={() => deleteSession(deleting.id)}
          onClose={(done) => {
            if (done) {
              setNotice(`${deleting.lesson} (${dateLabel(deleting.date)} ${deleting.time}) oturumu silindi.`);
              if (editing?.id === deleting.id) setEditing(null);
              if (participantsOf?.id === deleting.id) setParticipantsOf(null);
              sessions.reload();
              rooms.reload();
            }
            setDeleting(null);
          }}
        >
          <p>
            <strong>{deleting.lesson}</strong> · {dateLabel(deleting.date)} {deleting.time} · {deleting.room} · {deleting.trainer}
          </p>
          <p className="muted">
            {deleting.bookedCount > 0
              ? `Bu oturuma kayıtlı ${deleting.bookedCount} üyenin oturum kaydı da kaldırılır. Üyeler, salon ve eğitmen silinmez.`
              : 'Oturuma kayıtlı üye yok. Salon ve eğitmen etkilenmez.'}
          </p>
        </ConfirmDialog>
      )}
    </>
  );
}
