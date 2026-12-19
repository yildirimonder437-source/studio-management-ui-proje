// Salon, eğitmen ve ders türlerini ortak bir liste yapısıyla gösterir.
import { useCallback, useState } from 'react';
import { money } from '../api.js';
import { getLessonTypes, getRooms } from '../services/catalog.service.js';
import { getTrainerFee, getTrainers, updateTrainerFee } from '../services/trainer.service.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm, { amountField } from '../components/EditForm.jsx';
import Icon from '../components/Icon.jsx';

// Sayfa türüne göre başlık ve listeyi alan servis seçilir.
const catalogs = {
  rooms: {
    title: 'Salonlar',
    load: getRooms,
    description: 'Stüdyonuzdaki ders alanları.',
    icon: 'rooms',
  },
  trainers: {
    title: 'Eğitmenler',
    load: getTrainers,
    description: 'Eğitmen kadrosu ve saatlik ücret bilgileri.',
    icon: 'trainers',
  },
  lessons: {
    title: 'Ders Türleri',
    load: getLessonTypes,
    description: 'Program ve üye kayıtlarında kullanılan dersler.',
    icon: 'lessons',
  },
};
function TrainerFee({ trainer }) {
  const loadFee = useCallback((options) => getTrainerFee(trainer.id, options), [trainer.id]);
  const fee = useResource(loadFee);
  const [notice, setNotice] = useState('');
  return (
    <section className="panel form-panel">
      <h2>{trainer.name} · Eğitmen ücreti</h2>
      <p className="muted">Saatlik çalışma ücreti. Üye aidatından bağımsızdır.</p>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      <Resource resource={fee}>
        {(data) => (
          <>
            <p className="amount-display">
              {money(data.hourlyFee)} <small>/ saat</small>
            </p>
            <EditForm
              initial={{ hourlyFee: data.hourlyFee }}
              fields={[amountField('hourlyFee', 'Saatlik ücret (₺)')]}
              onSave={async (values) => {
                await updateTrainerFee(trainer.id, values.hourlyFee);
                setNotice('Eğitmenin saatlik ücreti güncellendi.');
                fee.reload();
              }}
            />
          </>
        )}
      </Resource>
    </section>
  );
}
export default function CatalogPage({ kind }) {
  const config = catalogs[kind];
  const items = useResource(config.load);
  const [selected, setSelected] = useState(null);
  return (
    <>
      <PageHeading title={config.title} description={config.description}>
        <button className="button secondary" onClick={items.reload}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
      </PageHeading>
      <Resource resource={items}>
        {(data) => (
          <div className="catalog-grid">
            {data.map((item) => (
              <article key={item.id} className="catalog-card">
                <span className="catalog-icon">
                  <Icon name={config.icon} size={25} />
                </span>
                <h2>{item.name}</h2>
                {kind === 'trainers' && (
                  <button
                    className="button secondary"
                    onClick={() => setSelected(item)}
                    aria-pressed={selected?.id === item.id}
                  >
                    {selected?.id === item.id ? 'Ücret bilgisi açık' : 'Saatlik ücreti yönet'}
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </Resource>
      {kind === 'trainers' && selected && <TrainerFee key={selected.id} trainer={selected} />}
    </>
  );
}
