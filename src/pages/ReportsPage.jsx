// Haftalık / aylık tahsilatı ve bekleyen aidatları ayrı gösterir.
// Toplamlar arayüzde hesaplanmaz: API gerçek aidat kayıtlarından (veritabanında) hesaplayıp gönderir.
import { useCallback, useState } from 'react';
import { monthLabel, money, shortDate, studioDate } from '../api.js';
import { getCollectionReport, getMonthlyReport } from '../services/report.service.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import Icon from '../components/Icon.jsx';

function ReportCard({ label, amount, caption, tone = '' }) {
  return (
    <article className={`report-card ${tone}`}>
      <span className="stat-label">{label}</span>
      <strong className="report-amount">{money(amount)}</strong>
      <span className="stat-caption">{caption}</span>
    </article>
  );
}

// İsteğe bağlı özellik: raporu Excel'in açabildiği CSV dosyasına aktarır (Türkçe Excel için ; ayırıcı ve UTF-8 BOM).
function exportCsv(summary, rows) {
  const amount = (value) => String(value).replace('.', ',');
  const lines = [
    ['Studio Management Tahsilat Raporu'],
    ['Referans tarihi', summary.referenceDate],
    [],
    ['Gösterge', 'Tutar (TRY)', 'Kayıt sayısı', 'Aralık'],
    ['Haftalık tahsilat', amount(summary.weeklyCollected), summary.weeklyPaidCount, `${summary.weekStart} / ${summary.weekEnd}`],
    ['Aylık tahsilat', amount(summary.monthlyCollected), summary.monthlyPaidCount, summary.month],
    ['Bekleyen aidat (tüm dönemler)', amount(summary.pendingAmount), summary.pendingCount, '-'],
    [],
    ['Ay', 'Tahsil edilen (TRY)', 'Ödeme sayısı', 'Bekleyen (TRY)', 'Bekleyen sayısı'],
    ...rows.map((row) => [row.month, amount(row.collected), row.collectedCount, amount(row.pending), row.pendingCount]),
  ];
  const csv = '\uFEFF' + lines.map((line) => line.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(';')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: `tahsilat-raporu-${summary.referenceDate}.csv` });
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const [date, setDate] = useState(studioDate());
  const loadSummary = useCallback((options) => getCollectionReport({ date }, options), [date]);
  const loadMonthly = useCallback((options) => getMonthlyReport({ months: 6, date }, options), [date]);
  const summary = useResource(date ? loadSummary : null);
  const monthly = useResource(date ? loadMonthly : null);

  return (
    <>
      <PageHeading title="Raporlar" description="Tahsil edilen aidatlar ile bekleyen aidatlar ayrı ayrı gösterilir.">
        <button className="button secondary" onClick={() => { summary.reload(); monthly.reload(); }}>
          <Icon name="refresh" size={17} /> Yenile
        </button>
        <button
          className="button primary"
          disabled={!summary.data || !monthly.data}
          onClick={() => exportCsv(summary.data, monthly.data)}
        >
          <Icon name="download" size={17} /> Excel’e aktar (CSV)
        </button>
      </PageHeading>

      <section className="panel filter-panel">
        <label className="field">
          <span>Rapor tarihi</span>
          <input type="date" value={date} min="0001-01-02" max="9999-12-31" onChange={(e) => setDate(e.target.value)} />
        </label>
        <p className="muted filter-note">
          Hafta Pazartesi–Pazar, ay seçilen tarihin ayıdır. Tahsilat <strong>ödeme tarihine</strong> göre,
          bekleyen tutar <strong>henüz ödenmemiş</strong> tüm aidatlardan hesaplanır; iki toplam birbirine eklenmez.
        </p>
      </section>

      {!date ? (
        <div className="feedback empty">Rapor için bir tarih seçin.</div>
      ) : (
        <>
          <Resource resource={summary}>
            {(data) => (
              <div className="report-grid">
                <ReportCard
                  label="Haftalık tahsilat"
                  amount={data.weeklyCollected}
                  caption={`${shortDate(data.weekStart)} – ${shortDate(data.weekEnd)} · ${data.weeklyPaidCount} ödeme`}
                />
                <ReportCard
                  label="Aylık tahsilat"
                  amount={data.monthlyCollected}
                  caption={`${monthLabel(data.month)} · ${data.monthlyPaidCount} ödeme`}
                />
                <ReportCard
                  label="Bekleyen aidat"
                  amount={data.pendingAmount}
                  caption={`${data.pendingCount} kayıt ödeme bekliyor`}
                  tone="pending"
                />
              </div>
            )}
          </Resource>

          <section className="panel" aria-labelledby="monthly-title">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">SON 6 AY</span>
                <h2 id="monthly-title">Aylık tahsilat dökümü</h2>
              </div>
              <a className="button secondary" href="#dues">Aidatlara git <Icon name="arrow" size={16} /></a>
            </div>
            <Resource resource={monthly}>
              {(rows) => {
                const max = Math.max(1, ...rows.map((row) => Math.max(row.collected, row.pending)));
                return (
                  <div className="table-scroll" role="region" aria-label="Aylık tahsilat tablosu" tabIndex="0">
                    <table>
                      <thead><tr><th>Ay</th><th>Tahsil edilen</th><th>Bekleyen (o dönemin)</th><th className="bar-column">Karşılaştırma</th></tr></thead>
                      <tbody>
                        {rows.map((row) => (
                          <tr key={row.month}>
                            <td className="lesson-name" data-label="Ay">{monthLabel(row.month)}</td>
                            <td data-label="Tahsil edilen"><span>{money(row.collected)} <small>({row.collectedCount})</small></span></td>
                            <td data-label="Bekleyen (o dönemin)"><span>{money(row.pending)} <small>({row.pendingCount})</small></span></td>
                            <td className="bar-column">
                              <div className="bar-track" aria-hidden="true">
                                <span className="bar-fill" style={{ width: `${(row.collected / max) * 100}%` }} />
                              </div>
                              <div className="bar-track" aria-hidden="true">
                                <span className="bar-fill pending" style={{ width: `${(row.pending / max) * 100}%` }} />
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              }}
            </Resource>
            <div className="panel-footnote">
              <span className="legend paid" /> Tahsil edilen <span className="legend pending" /> Bekleyen · Tutarlar Türk lirasıdır.
            </div>
          </section>
        </>
      )}
    </>
  );
}
