// Üye listesini, aramayı, üye ekleme/düzenleme ekranını ve silme onayını yönetir.
import { useCallback, useState } from 'react';
import { createMember, deleteMember, getMemberById, getMembers, updateMember } from '../services/member.service.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm, { nameField } from '../components/EditForm.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Icon from '../components/Icon.jsx';

function MemberEditor({ id, onSaved, onCancel }) {
  const loadMember = useCallback((options) => getMemberById(id, options), [id]);
  const member = useResource(id ? loadMember : null);
  const form = (data) => (
    <EditForm
      initial={{ name: data.name }}
      fields={[nameField]}
      label={id ? 'Üyeyi güncelle' : 'Üyeyi ekle'}
      onCancel={onCancel}
      onSave={async (values) => {
        // Üye numarası varsa mevcut kaydı güncelleriz, yoksa yeni üye ekleriz.
        const saved = await (id ? updateMember(id, values.name) : createMember(values.name));
        onSaved(saved);
      }}
    />
  );
  return (
    <section className="panel form-panel">
      <h2>{id ? 'Üye bilgilerini düzenle' : 'Yeni üye'}</h2>
      {id ? <Resource resource={member}>{form}</Resource> : form({ name: '' })}
    </section>
  );
}
export default function MembersPage({ startCreating = false }) {
  // Sayfa listeyi getMembers ile ister; yükleme ve hata durumlarını useResource izler.
  const members = useResource(getMembers);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(startCreating ? {} : null);
  const [deleting, setDeleting] = useState(null); // Silinmek üzere seçilen üye: { id, name }
  const [notice, setNotice] = useState('');
  return (
    <>
      <PageHeading
        title="Üyeler"
        description="Üye bilgilerini görüntüleyin, yeni üyelerinizi kaydedin."
      >
        <button className="button secondary" onClick={members.reload}>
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
          Yeni üye
        </button>
      </PageHeading>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      {editing && (
        <MemberEditor
          key={editing.id || 'new'}
          id={editing.id}
          onCancel={() => setEditing(null)}
          onSaved={(member) => {
            setEditing(null);
            setQuery('');
            setNotice(`${member.name} kaydedildi.`);
            // Kayıt başarılı olunca listeyi API'den yeniden alırız.
            members.reload();
          }}
        />
      )}
      <section className="panel">
        <div className="panel-heading">
          <h2>Üye listesi</h2>
          <label className="field search-field">
            <span>Üye ara</span>
            <input
              type="search"
              placeholder="Ad veya üye no…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>
        <Resource
          resource={members}
          empty="Henüz üye bulunmuyor. Yeni üye butonuyla ilk kaydı oluşturabilirsiniz."
        >
          {(data) => {
            const term = query.trim().replace(/^#/, '').toLocaleLowerCase('tr-TR');
            const filtered = data.filter(
              (member) =>
                member.name.toLocaleLowerCase('tr-TR').includes(term) || String(member.id) === term,
            );
            return filtered.length ? (
              <div className="table-scroll" role="region" aria-label="Üye listesi" tabIndex="0">
                <table>
                  <thead>
                    <tr>
                      <th>Üye</th>
                      <th>Üye no</th>
                      <th>İşlemler</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((member) => (
                      <tr key={member.id}>
                        <td className="lesson-name" data-label="Üye"><span className="member-cell"><span className="member-avatar" data-tone={member.name.length % 5} aria-hidden="true">{member.name.trim().slice(0, 1).toLocaleUpperCase('tr-TR')}</span>{member.name}</span></td>
                        <td data-label="Üye no"><span className="id-chip">#{member.id}</span></td>
                        <td>
                          <div className="row-actions">
                            <button
                              className="text-button"
                              onClick={() => {
                                setEditing(member);
                                setNotice('');
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              aria-label={`${member.name} bilgilerini düzenle`}
                            >
                              Düzenle
                            </button>
                            <a className="text-button" href={`#registrations/${member.id}`}>
                              Ders kayıtları
                            </a>
                            <a className="text-button" href={`#dues/${member.id}`}>
                              Aidatlar
                            </a>
                            <button
                              className="text-button danger"
                              onClick={() => {
                                // Silinecek kayıt satırdaki üyedir; kimliği (member.id) bu satırdan gelir.
                                setDeleting(member);
                                setNotice('');
                              }}
                              aria-label={`${member.name} (#${member.id}) üyesini sil`}
                            >
                              Sil
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="feedback empty" role="status">
                Aramanızla eşleşen üye bulunamadı.
              </div>
            );
          }}
        </Resource>
      </section>
      {/* Silme akışı: Onaylanınca member.service.js → deleteMember(id) ile DELETE isteği gider.
          Hata olursa (404, bağlantı) pencere açık kalır, API'nin mesajı gösterilir ve liste değişmez. */}
      {deleting && (
        <ConfirmDialog
          title="Üye silinsin mi?"
          onConfirm={() => deleteMember(deleting.id)}
          onClose={(done) => {
            if (done) {
              // API 204 döndürdü: bilgi mesajı gösterilir ve liste API'den yeniden alınır (GET getMembers).
              setNotice(`${deleting.name} (#${deleting.id}) silindi.`);
              if (editing?.id === deleting.id) setEditing(null);
              members.reload();
            }
            setDeleting(null);
          }}
        >
          <p>
            <strong>{deleting.name}</strong> · Üye no <strong>#{deleting.id}</strong>
          </p>
          <p className="muted">
            Yalnızca bu üye numarasına sahip kayıt silinir; aynı adlı diğer üyeler etkilenmez. Üyenin ders kayıtları,
            oturum kayıtları ve aidat kayıtları da kaldırılır. Bu işlem geri alınamaz.
          </p>
        </ConfirmDialog>
      )}
    </>
  );
}
