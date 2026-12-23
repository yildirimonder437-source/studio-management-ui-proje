// Oturum listesini tablonun satırlarına dönüştürür; kendi başına API isteği göndermez.
// İşlem düğmeleri (düzenle, katılımcılar, sil) sayfadan gelen fonksiyonları çağırır.
import { dateLabel } from '../api.js';

function Capacity({ session }) {
  const full = session.bookedCount >= session.capacity;
  return <span className={`capacity-pill ${full ? 'full' : ''}`} title={full ? 'Oturum dolu' : 'Boş yer var'}>
    {session.bookedCount}/{session.capacity}
  </span>;
}

export default function ScheduleTable({ sessions, showDate = false, onEdit, onParticipants, onDelete }) {
  const hasActions = Boolean(onEdit || onParticipants || onDelete);
  const showCapacity = sessions.some((session) => session.capacity > 0);
  return <div className="table-scroll" role="region" aria-label="Ders programı tablosu" tabIndex="0"><table>
    <thead><tr>
      {showDate && <th>Tarih</th>}<th>Saat</th><th>Ders</th><th>Salon</th><th>Eğitmen</th>
      {showCapacity && <th>Doluluk</th>}
      {hasActions && <th><span className="sr-only">İşlem</span></th>}
    </tr></thead>
    <tbody>{sessions.map((session) => <tr key={session.id}>
      {showDate && <td className="nowrap" data-label="Tarih">{dateLabel(session.date)}</td>}
      <td data-label="Saat"><span className="time-pill">{session.time}</span></td>
      <td className="lesson-name" data-label="Ders">{session.lesson}</td>
      <td data-label="Salon">{session.room}</td>
      <td data-label="Eğitmen"><span className="trainer-cell"><span className="initial" data-tone={session.trainer.length % 5}>{session.trainer.slice(0, 1)}</span>{session.trainer}</span></td>
      {showCapacity && <td data-label="Doluluk"><Capacity session={session} /></td>}
      {hasActions && <td><div className="row-actions">
        {onEdit && <button className="text-button" aria-label={`${session.lesson}, ${session.time} oturumunu düzenle`} onClick={() => onEdit(session)}>Düzenle</button>}
        {onParticipants && <button className="text-button" aria-label={`${session.lesson}, ${session.time} oturumunun katılımcıları`} onClick={() => onParticipants(session)}>Katılımcılar</button>}
        {onDelete && <button className="text-button danger" aria-label={`${session.lesson}, ${session.time} oturumunu sil`} onClick={() => onDelete(session)}>Sil</button>}
      </div></td>}
    </tr>)}</tbody>
  </table></div>;
}
