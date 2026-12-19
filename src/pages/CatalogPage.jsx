// Salon, eğitmen ve ders türlerini ortak bir yapıyla listeler, ekler, düzenler ve siler.
import { useCallback, useState } from 'react';
import { money } from '../api.js';
import {
  createLessonType, createRoom, deleteLessonType, deleteRoom, getLessonTypes, getRooms,
  moveRoomSessions, updateLessonType, updateRoom,
} from '../services/catalog.service.js';
import {
  createTrainer, deleteTrainer, getTrainerFee, getTrainers, updateTrainer, updateTrainerFee,
} from '../services/trainer.service.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm, { amountField } from '../components/EditForm.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Icon from '../components/Icon.jsx';

const nameInput = (label) => ({ name: 'name', label, required: true, minLength: 2, maxLength: 100, autoComplete: 'off' });

// Sayfa türüne göre başlık, alanlar ve kullanılacak servis fonksiyonları seçilir.
const catalogs = {
  rooms: {
    title: 'Salonlar',
    singular: 'salon',
    description: 'Stüdyonuzdaki ders alanları ve kapasiteleri.',
    icon: 'rooms',
    load: getRooms,
    create: createRoom,
    update: updateRoom,
    remove: deleteRoom,
    fields: [nameInput('Salon adı'), { name: 'capacity', label: 'Kapasite (kişi)', type: 'number', min: 1, max: 200, step: 1, required: true, inputMode: 'numeric', help: 'Bir oturuma kaydolabilecek en fazla üye sayısı.' }],
    empty: { name: '', capacity: 12 },
    toForm: (item) => ({ name: item.name, capacity: item.capacity }),
    meta: (item) => `Kapasite ${item.capacity} kişi · ${item.sessionCount} oturum`,
  },
  trainers: {
    title: 'Eğitmenler',
    singular: 'eğitmen',
    description: 'Eğitmen kadrosu ve saatlik ücret bilgileri.',
    icon: 'trainers',
    load: getTrainers,
    create: createTrainer,
    update: updateTrainer,
    remove: deleteTrainer,
    fields: [nameInput('Eğitmen adı'), amountField('hourlyFee', 'Saatlik ücret (₺)')],
    empty: { name: '', hourlyFee: '' },
    toForm: (item) => ({ name: item.name, hourlyFee: item.hourlyFee }),
    meta: (item) => `${money(item.hourlyFee)} / saat · ${item.sessionCount} oturum`,
  },
  lessons: {
    title: 'Ders Türleri',
    singular: 'ders türü',
    description: 'Program ve üye kayıtlarında kullanılan dersler.',
    icon: 'lessons',
    load: getLessonTypes,
    create: createLessonType,
    update: updateLessonType,
    remove: deleteLessonType,
    fields: [nameInput('Ders türü adı')],
    empty: { name: '' },
    toForm: (item) => ({ name: item.name }),
    meta: (item) => `${item.sessionCount} oturum · ${item.enrollmentCount} üye kaydı`,
  },
};

function TrainerFee({ trainer, onSaved }) {
  const loadFee = useCallback((options) => getTrainerFee(trainer.id, options), [trainer.id]);
  const fee = useResource(loadFee);
  const [notice, setNotice] = useState('');
  return (
    <section className="panel form-panel">
      <h2>{trainer.name} · Eğitmen ücreti</h2>
      <p className="muted">Saatlik çalışma ücreti. Üye aidatından bağımsızdır.</p>
      {notice && <p className="success" role="status">{notice}</p>}
      <Resource resource={fee}>
        {(data) => (
          <>
            <p className="amount-display">{money(data.hourlyFee)} <small>/ saat</small></p>
            <EditForm
              initial={{ hourlyFee: data.hourlyFee }}
              fields={[amountField('hourlyFee', 'Saatlik ücret (₺)')]}
              onSave={async (values) => {
                await updateTrainerFee(trainer.id, values.hourlyFee);
                setNotice('Eğitmenin saatlik ücreti güncellendi.');
                fee.reload();
                onSaved();
              }}
            />
          </>
        )}
      </Resource>
    </section>
  );
}

// Salon silme 409 ile reddedilirse: oturumları başka salona taşıma seçeneği sunulur.
function RoomMoveHelper({ room, rooms, onMoved }) {
  const targets = rooms.filter((item) => item.id !== room.id);
  const [targetId, setTargetId] = useState(targets[0]?.id ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState('');
  if (!targets.length) return <p className="muted">Taşıma için başka salon yok. Önce yeni bir salon ekleyin.</p>;
  return (
    <div className="move-helper">
      <p><strong>Çözüm:</strong> {room.name} salonundaki oturumları başka salona taşıyın, sonra tekrar silin.</p>
      <div className="inline-form">
        <label className="field">
          <span>Hedef salon</span>
          <select value={targetId} onChange={(e) => setTargetId(e.target.value)} disabled={busy}>
            {targets.map((item) => <option key={item.id} value={item.id}>{item.name} (kapasite {item.capacity})</option>)}
          </select>
        </label>
        <button type="button" className="button secondary" disabled={busy} onClick={async () => {
          setBusy(true); setError(null);
          try {
            const moved = await moveRoomSessions(room.id, targetId);
            setResult(`${moved.movedCount} oturum taşındı. Şimdi “Sil” düğmesine tekrar basabilirsiniz.`);
            onMoved();
          } catch (failure) { setError(failure); }
          finally { setBusy(false); }
        }}><Icon name="move" size={16} /> {busy ? 'Taşınıyor…' : 'Oturumları taşı'}</button>
      </div>
      <a className="text-button" href={`#sessions/room/${room.id}`}>Oturumları tek tek görmek için Ders Programı’nı aç</a>
      {result && <p className="success" role="status">{result}</p>}
      <ErrorMessage error={error} />
    </div>
  );
}

export default function CatalogPage({ kind }) {
  const config = catalogs[kind];
  const items = useResource(config.load);
  const [editing, setEditing] = useState(null); // null: kapalı, {}: yeni kayıt, {id,...}: düzenleme
  const [deleting, setDeleting] = useState(null);
  const [feeTrainer, setFeeTrainer] = useState(null);
  const [notice, setNotice] = useState('');

  return (
    <>
      <PageHeading title={config.title} description={config.description}>
        <button className="button secondary" onClick={items.reload}>
          <Icon name="refresh" size={17} /> Yenile
        </button>
        <button className="button primary" onClick={() => { setEditing({}); setNotice(''); }}>
          <Icon name="plus" size={18} /> Yeni {config.singular}
        </button>
      </PageHeading>
      {notice && <p className="success" role="status">{notice}</p>}

      {editing && (
        <section className="panel form-panel">
          <h2>{editing.id ? `${editing.name} · Düzenle` : `Yeni ${config.singular}`}</h2>
          <EditForm
            key={editing.id || 'new'}
            initial={editing.id ? config.toForm(editing) : config.empty}
            fields={config.fields}
            label={editing.id ? 'Değişiklikleri kaydet' : 'Ekle'}
            onCancel={() => setEditing(null)}
            onSave={async (values) => {
              // Kimlik varsa PUT (güncelle), yoksa POST (ekle) isteği gönderilir.
              const saved = await (editing.id ? config.update(editing.id, values) : config.create(values));
              setEditing(null);
              setNotice(`${saved.name} kaydedildi.`);
              items.reload();
            }}
          />
        </section>
      )}

      <Resource resource={items} empty={`Henüz ${config.singular} yok. “Yeni ${config.singular}” ile ekleyebilirsiniz.`}>
        {(data) => (
          <div className="catalog-grid">
            {data.map((item) => (
              <article key={item.id} className="catalog-card">
                <span className="catalog-icon"><Icon name={config.icon} size={25} /></span>
                <h2>{item.name}</h2>
                <p className="catalog-meta">{config.meta(item)}</p>
                <div className="card-actions">
                  <button className="button secondary" onClick={() => { setEditing(item); setNotice(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                    <Icon name="edit" size={16} /> Düzenle
                  </button>
                  <button className="button danger-outline" onClick={() => { setDeleting(item); setNotice(''); }} aria-label={`${item.name} kaydını sil`}>
                    <Icon name="trash" size={16} /> Sil
                  </button>
                  {kind === 'trainers' && (
                    <button className="text-button" onClick={() => setFeeTrainer(item)} aria-pressed={feeTrainer?.id === item.id}>
                      {feeTrainer?.id === item.id ? 'Ücret bilgisi açık' : 'Saatlik ücreti yönet'}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </Resource>

      {kind === 'trainers' && feeTrainer && <TrainerFee key={feeTrainer.id} trainer={feeTrainer} onSaved={items.reload} />}

      {deleting && (
        <ConfirmDialog
          title={`${deleting.name} silinsin mi?`}
          onConfirm={() => config.remove(deleting.id)}
          onClose={(done) => {
            if (done) {
              setNotice(`${deleting.name} silindi.`);
              if (editing?.id === deleting.id) setEditing(null);
              if (feeTrainer?.id === deleting.id) setFeeTrainer(null);
            }
            setDeleting(null);
            items.reload();
          }}
          renderErrorHelp={(error) => error.status === 409 && (kind === 'rooms'
            ? <RoomMoveHelper room={deleting} rooms={items.data || []} onMoved={items.reload} />
            : <a className="text-button" href="#sessions">Ders Programı’nı aç ve oturumları düzenle</a>)}
        >
          <p>{config.meta(deleting)}</p>
          <p className="muted">
            Bağlı oturum veya kayıt varsa API silmeye izin vermez ve nedenini gösterir; bu durumda önce bağlantıları kaldırmanız gerekir.
          </p>
        </ConfirmDialog>
      )}
    </>
  );
}
