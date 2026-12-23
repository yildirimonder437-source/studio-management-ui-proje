# Studio Management UI — İnternet Programcılığı I Dönem Projesi

Pilates / yoga stüdyosu yönetim paneli (**React 19 + Vite**). Üyeler, salonlar, eğitmenler, ders türleri, ders programı, üye–oturum kayıtları, aidat takibi ve tahsilat raporları için ekranlar içerir. Arayüz veriyi **yalnızca Studio Management API** üzerinden alır ve değiştirir; Supabase'e doğrudan bağlanmaz.

> API (.NET 10, Supabase PostgreSQL) önce çalışmalıdır.

## Repolar

| | Bu proje (benim repom) | Başlangıç reposu (ders için verilen) |
|---|---|---|
| **API** | [yildirimonder437-source/studio-management-api](https://github.com/yildirimonder437-source/studio-management-api) | [goncakoprulu/studio-management-api](https://github.com/goncakoprulu/studio-management-api) |
| **UI** | [yildirimonder437-source/studio-management-ui-proje](https://github.com/yildirimonder437-source/studio-management-ui-proje) | [goncakoprulu/studio-management-starter](https://github.com/goncakoprulu/studio-management-starter) |

---

## 1. Çalıştırma

Kodun güncel hâli `developer` dalındadır:
```sh
git clone -b developer https://github.com/yildirimonder437-source/studio-management-ui-proje.git
cd studio-management-ui-proje
```

1. **API'yi başlatın** (API reposundaki README → `dotnet run --launch-profile http`). Swagger: http://localhost:5050/swagger
2. Bu klasörde (Node.js 22.12+):
   ```sh
   npm ci
   npm run dev
   ```
3. Paneli açın: **http://localhost:5173**
4. API başka adresteyse `.env.example` dosyasını `.env.local` olarak kopyalayıp `VITE_API_URL` değerini değiştirin, Vite'ı yeniden başlatın.

Kontroller:
```sh
npm test        # 52 servis testi: doğru URL, HTTP metodu ve gövde; 204 ve 409 davranışı
npm run build   # üretim derlemesi
```

**Supabase bağlantısı** API tarafında ayarlanır (API README → “Supabase bağlantısı”). UI'da Supabase anahtarı yoktur.

---

## 2. Dosya düzeni (ekran / bileşen / API çağrısı ayrımı)

```text
src/
  App.jsx               Adrese göre sayfa seçimi ve parametreler (#dues/3, #sessions/room/2)
  api.js                Ortak request(): API adresi, JSON, hata mesajı, 204 No Content
  layouts/
    DashboardLayout.jsx Ortak yerleşim: Sidebar + Toolbar + içerik + Footer
  pages/                Ekranlar (API adresi içermez, servis fonksiyonlarını çağırır)
    HomePage, MembersPage, SessionsPage, CatalogPage, MemberRecordsPage, ReportsPage
  components/           Tekrar kullanılan parçalar
    Sidebar, Toolbar, EditForm, Feedback, ScheduleTable, StatCard, Icon,
    ApiStatus ★, ConfirmDialog ★, SessionParticipants ★, MemberBookings ★, DueTracker ★
  services/             Tüm API adresleri burada (her konu kendi dosyasında)
    member, session, catalog, trainer, dashboard, due ★, report ★
  hooks/useResource.js  Yükleniyor / hata / veri / yenileme durumu
```

`tests/services.test.js` sayfa, hook ve bileşen dosyalarında `/api/` adresi veya doğrudan `fetch` olmadığını da kontrol eder.

**Sayfalar arası parametre:** Üye kimliği adresle taşınır. Örneğin Üyeler tablosunda “Aidatlar” → `#dues/5`. `App.jsx` adresi `route.split('/')` ile böler ve `memberId` olarak `MemberRecordsPage`'e verir. Salon silinemezse “Ders Programı'nı aç” bağlantısı `#sessions/room/2` adresine gider ve `SessionsPage` o salonun oturumlarını filtreli açar (`initialRoomId`).

---

## 3. Ekranlar ve özellikler

| Ekran | Yapılabilenler |
|---|---|
| **Üyeler** | Liste, arama, ekle, düzenle, ★ **sil** (onay penceresi üye numarasını gösterir; aynı adlı diğer üye kalır) |
| **Ders Programı** | Tarih/salon filtresi, oturum ekle/düzenle (salon değiştirerek taşıma), ★ sil, ★ **Katılımcılar** paneli (üye ekle / yanlış kaydı kaldır), ★ doluluk sütunu (3/12) |
| **Ders Kayıtları** | ★ Üyenin oturum kayıtları (kaydet / kaldır) + ders türü kayıtları |
| **Aidatlar** | ★ Tüm üyelerin aidat listesi (dönem/durum filtresi), aidat ekle, **Ödendi ↔ Bekliyor**, hatalı aidatı sil + üye bazında aylık aidat ve dönem ödemesi |
| **Raporlar** ★ | Haftalık tahsilat, aylık tahsilat, bekleyen aidat (ayrı kartlar), son 6 ay dökümü, **Excel'e aktar (CSV)** |
| **Salonlar / Eğitmenler / Ders Türleri** | ★ Ekle, düzenle, sil. Bağlı oturum varsa API'nin 409 mesajı gösterilir; salonlarda **“Oturumları taşı”** çözümü sunulur |

**Durumlar:** Her listede yükleniyor (spinner), boş liste ve hata (yeniden dene) durumları vardır (`Feedback.jsx`). Formlar boş/kısa adı ve aralık dışı tutarı tarayıcıda engeller. API'den gelen 400 alan hataları ve 409 iş kuralı mesajları kullanıcıya aynen gösterilir.

**Mobil uyum:** 760 px altında menü çekmeceye dönüşür, kartlar ve form düğmeleri tek sütuna iner. Tablolarda her satır bir karta dönüşür: sütun adı `<td data-label="Salon">` özelliğinden CSS ile yazılır, yana kaydırmak gerekmez.

---

## 4. Örnek akış: Üye silme

1. `MembersPage.jsx` → satırdaki **Sil** → `setDeleting(member)` → `ConfirmDialog` açılır (üye adı + `#id`)
2. **Sil** onayı → `deleteMember(id)` (`services/member.service.js`) → `request()` (`api.js`)
3. Network: `DELETE http://localhost:5050/api/members/deleteMember/5` → **204 No Content**
4. Başarılıysa: bilgi mesajı + `members.reload()` → Network'te `GET /api/members/getMembers` → liste güncellenir
5. Başarısızsa (404, API kapalı): pencere açık kalır, hata kutusunda nedeni yazar, liste değişmez

---

## 5. Hazır gelen / değiştirilen / eklenen

**Başlangıç reposu:** [goncakoprulu/studio-management-starter](https://github.com/goncakoprulu/studio-management-starter) (ders için verilen başlangıç projesi). UI sıfırdan yazılmadı; üzerine geliştirildi. `main` dalındaki ilk commit başlangıç hâlidir, `developer` dalındaki commit'ler benim eklemelerimdir.

| | Dosyalar |
|---|---|
| **Hazır geldi (değiştirilmedi)** | `DashboardLayout`, `StatCard`, `useResource`, `dashboard.service.js`, `styles.css` |
| **Değiştirildi** | `main.jsx` (3D kart efektini başlatır), `AppFooter` (marka adı), `App.jsx` (Raporlar + salon parametresi, sekme başlığı), `api.js` (204 ve 409), `Sidebar` (Raporlar, API durum göstergesi, marka adı), `Toolbar` (bugünün tarihi), `Feedback` (durum koduna göre başlık, sayfa başlığında menüdeki simge), `HomePage` (tahsilat kartları, karşılama görseli), `Icon` (yeni simgeler), `EditForm` (hatalı alanı adıyla ve nedeniyle gösterme), `ScheduleTable` (doluluk, katılımcılar, sil), `MembersPage` (silme), `SessionsPage` (silme, katılımcılar, salon filtresiyle açılış), `CatalogPage` (tam CRUD + taşıma), `MemberRecordsPage` (oturum kayıtları, aidat takibi), `member/session/catalog/trainer.service.js`, `studio-theme.css` (yeni arayüz tasarımı), `tests/services.test.js` |
| **Yeni eklendi** | `pages/ReportsPage.jsx`, `tilt.js`, `components/ConfirmDialog.jsx`, `ApiStatus.jsx`, `SessionParticipants.jsx`, `MemberBookings.jsx`, `DueTracker.jsx`, `services/due.service.js`, `report.service.js` |

### Dal (branch) ve pull request akışı

| Dal | İçerik |
|---|---|
| `main` | Ders için verilen başlangıç projesi |
| `developer` | Benim geliştirmelerim; her özellik ayrı ve ne yaptığını anlatan bir commit |

Geliştirmeler `developer` dalında commit edildi, çalıştığı doğrulandıktan sonra `developer → main` pull request'i açıldı. Yalnızca benim eklediğim kodu görmek için PR'daki **Files changed** sekmesine bakılabilir.

### Arayüz tasarımı

Panelin marka adı **YILDIRIM Pilates**. Koyu ve premium bir görünüm hedeflendi: obsidyen ve gece moru zemin, kontrollü cam yüzeyler, **şampanya altını** vurgular; **zümrüt** ödendi / tahsilat, **mercan–kiremit** bekliyor / uyarı rengidir. Tasarımın tamamı `studio-theme.css` içindedir; sayfaların davranışı ve API çağrıları değişmedi.

- **Yazı tipleri:** Plus Jakarta Sans (metin) ve Cormorant Garamond (başlık ve büyük rakamlar) `src/assets/fonts` içine gömülüdür, internet gerekmez. İkisi de SIL Open Font License ile ücretsizdir; `latin-ext` dosyaları Türkçe karakterler ve ₺ içindir.
- **3D kart efekti:** `src/tilt.js` fareyi izleyip istatistik, tahsilat, katalog ve rapor kartlarını hafifçe eğer ve üzerlerine ışık düşürür. Tek bir dinleyiciyle çalışır, kart bileşenlerine kod eklenmez; dokunmatik ekranlarda ve "daha az hareket" tercihinde kapalıdır.
- **Genel Bakış:** Karşılama alanındaki altın küre ve cam Pilates halkası koddaki SVG ile çizilir (resim dosyası yok). Altında salon / üye / eğitmen sayıları ve **tahsilat kartları** (haftalık, aylık, bekleyen aidat, tahsilat oranı) vardır; tahsilat kartları veriyi Raporlar sayfasıyla aynı `getCollectionReport` servisinden alır (toplamlar API'de hesaplanır) ve tıklanınca Raporlar'a gider.
- **API durum göstergesi:** Kenar menünün altındaki `ApiStatus.jsx`, `dashboard.service.js` içindeki `getDashboardSummary` metodunu kullanır: yeşil nokta API'nin (ve arkasındaki Supabase'in) yanıt verdiğini, kırmızı nokta API'ye ulaşılamadığını gösterir; tıklanınca yeniden dener.
