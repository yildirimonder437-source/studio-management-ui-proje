// Tüm üyelerin aidatlarını takip eder: filtreleme, aidat ekleme, ödendi/bekliyor değiştirme, hatalı kaydı silme.
// Toplam tahsilat burada hesaplanmaz; Raporlar sayfası toplamları API'den alır.
import { useCallback, useEffect, useState } from 'react';
import { monthLabel, money, shortDate, studioDate } from '../api.js';
import { createDue, deleteDue, getDues, updateDueStatus } from '../services/due.service.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, Resource } from './Feedback.jsx';
import EditForm, { amountField } from './EditForm.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import Icon from './Icon.jsx';

export default function DueTracker({ members, onChanged, refreshKey = 0 }) {
  const [period, setPeriod] = useState(studioDate().slice(0, 7));
  const [status, setStatus] = useState('all');
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState('');
  const [rowError, setRowError] = useState(null);
  const [busyKey, setBusyKey] = useState('');
  const [deleting, setDeleting] = useState(null);
  const loadDues = useCallback((options) => getDues({ period, status }, options), [period, status]);
  const dues = useResource(loadDues);
  const { reload } = dues;
  // Üye bazlı aidat formunda kayıt yapılınca (refreshKey artar) liste filtreler korunarak yenilenir.
  useEffect(() => { if (refreshKey) reload(); }, [refreshKey]); // eslint-disable-line react-hooks/exhaustive-deps

  function changed(message) {
    setNotice(message);
    dues.reload();
    onChanged?.();
  }

  async function toggle(due) {
    const key = `${due.memberId}:${due.period}`;
    setBusyKey(key);
    setRowError(null);
    setNotice('');
    try {
      await updateDueStatus(due.memberId, due.period, !due.isPaid);
      changed(`${due.memberName} · ${monthLabel(due.period)} aidatı “${due.isPaid ? 'Bekliyor' : 'Ödendi'}” yapıldı.`);
    } catch (failure) {
      setRowError(failure);
    } finally {
      setBusyKey('');
    }
  }

  return (
    <section className="panel" aria-labelledby="due-tracker-title">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">AİDAT TAKİBİ</span>
          <h2 id="due-tracker-title">Tüm üyelerin aidatları</h2>
        </div>
        <div className="schedule-actions">
          <a className="button secondary" href="#reports"><Icon name="chart" size={16} /> Raporlar</a>
          <button className="button primary" onClick={() => { setAdding((v) => !v); setNotice(''); }} aria-expanded={adding}>
            <Icon name={adding ? 'close' : 'plus'} size={17} /> {adding ? 'Formu kapat' : 'Aidat ekle'}
          </button>
        </div>
      </div>

      {adding && (
        <div className="form-panel nested-form">
          <EditForm
            initial={{ memberId: '', period: studioDate().slice(0, 7), amount: '', isPaid: false }}
            fields={[
              { name: 'memberId', label: 'Üye', type: 'select', required: true, options: members.map((m) => ({ id: m.id, name: `${m.name} · #${m.id}` })) },
              { name: 'period', label: 'Dönem', type: 'month', required: true, min: '0001-01', max: '9999-12' },
              { ...amountField('amount', 'Tutar (₺)'), min: 0.01 },
              { name: 'isPaid', label: 'Ödendi olarak kaydet', type: 'checkbox' },
            ]}
            label="Aidatı ekle"
            onCancel={() => setAdding(false)}
            onSave={async (values) => {
              const saved = await createDue(values);
              setAdding(false);
              setPeriod(saved.period);
              changed(`${saved.memberName} için ${monthLabel(saved.period)} aidatı eklendi.`);
            }}
          />
        </div>
      )}

      <div className="schedule-controls">
        <label className="field">
          <span>Dönem</span>
          <input type="month" value={period} min="0001-01" max="9999-12" onChange={(e) => setPeriod(e.target.value)} />
        </label>
        <label className="field">
          <span>Durum</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">Tümü</option>
            <option value="paid">Ödendi</option>
            <option value="pending">Bekliyor</option>
          </select>
        </label>
        <button className="button secondary" onClick={() => { setPeriod(''); setStatus('all'); }}>Tüm dönemler</button>
      </div>

      {notice && <div className="panel-message"><p className="success" role="status">{notice}</p></div>}
      {rowError && <div className="panel-message"><ErrorMessage error={rowError} /></div>}

      <Resource resource={dues} empty="Seçilen filtrelere uygun aidat kaydı yok. “Aidat ekle” ile yeni kayıt oluşturabilirsiniz.">
        {(data) => (
          <div className="table-scroll" role="region" aria-label="Aidat listesi" tabIndex="0">
            <table>
              <thead><tr><th>Üye</th><th>Dönem</th><th>Tutar</th><th>Durum</th><th>Ödeme tarihi</th><th><span className="sr-only">İşlem</span></th></tr></thead>
              <tbody>
                {data.map((due) => {
                  const key = `${due.memberId}:${due.period}`;
                  return (
                    <tr key={key}>
                      <td className="lesson-name" data-label="Üye"><span>{due.memberName} <small>#{due.memberId}</small></span></td>
                      <td data-label="Dönem">{monthLabel(due.period)}</td>
                      <td data-label="Tutar">{money(due.amount)}</td>
                      <td data-label="Durum"><span className={`badge ${due.isPaid ? 'paid' : 'unpaid'}`}>{due.isPaid ? 'Ödendi' : 'Bekliyor'}</span></td>
                      <td data-label="Ödeme tarihi">{due.paidOn ? shortDate(due.paidOn) : '—'}</td>
                      <td>
                        <div className="row-actions">
                          <button className="text-button" disabled={busyKey === key} onClick={() => toggle(due)}>
                            {busyKey === key ? 'Kaydediliyor…' : due.isPaid ? 'Bekliyor yap' : 'Ödendi yap'}
                          </button>
                          <button className="text-button danger" onClick={() => { setDeleting(due); setNotice(''); }}
                            aria-label={`${due.memberName} ${due.period} aidatını sil`}>Sil</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Resource>

      {deleting && (
        <ConfirmDialog
          title="Aidat kaydı silinsin mi?"
          onConfirm={() => deleteDue(deleting.memberId, deleting.period)}
          onClose={(done) => {
            if (done) changed(`${deleting.memberName} · ${monthLabel(deleting.period)} aidat kaydı silindi.`);
            setDeleting(null);
          }}
        >
          <p><strong>{deleting.memberName}</strong> · {monthLabel(deleting.period)} · {money(deleting.amount)} ({deleting.isPaid ? 'Ödendi' : 'Bekliyor'})</p>
          <p className="muted">Hatalı girilmiş aidatı kaldırır. Üye ve diğer dönemlerin aidatları etkilenmez{deleting.isPaid ? '; ödenmiş olduğu için tahsilat raporundan da düşer' : ''}.</p>
        </ConfirmDialog>
      )}
    </section>
  );
}
