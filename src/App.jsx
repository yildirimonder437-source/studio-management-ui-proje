// Adresin # işaretinden sonraki kısmına göre görüntülenecek sayfayı seçer.
// Örnek adresler: #members, #dues/3 (3 numaralı üye), #sessions/new, #sessions/room/2 (2 numaralı salonun oturumları)
import { useEffect, useState } from 'react';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import { navigation } from './components/Sidebar.jsx';
import HomePage from './pages/HomePage.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import SessionsPage from './pages/SessionsPage.jsx';
import MembersPage from './pages/MembersPage.jsx';
import MemberRecordsPage from './pages/MemberRecordsPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';

export default function App() {
  const [route, setRoute] = useState(window.location.hash.slice(1) || 'home');
  useEffect(() => {
    const navigate = () => { setRoute(window.location.hash.slice(1) || 'home'); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  // page: sayfa adı, param / param2: adresteki parametreler (üye kimliği, "new", "room" + salon kimliği).
  const [page, param, param2] = route.split('/');
  useEffect(() => { document.title = `${navigation.find(([id]) => id === page)?.[1] || 'Sayfa bulunamadı'} · Yıldırım Pilates`; }, [page]);
  let content;
  if (page === 'home') content = <HomePage/>;
  else if (['rooms', 'trainers', 'lessons'].includes(page)) content = <CatalogPage key={page} kind={page}/>;
  else if (page === 'sessions') content = <SessionsPage key={route} startCreating={param === 'new'} initialRoomId={param === 'room' && /^\d+$/.test(param2 || '') ? param2 : ''}/>;
  else if (page === 'members') content = <MembersPage key={route} startCreating={param === 'new'}/>;
  else if (['registrations', 'dues'].includes(page)) content = <MemberRecordsPage key={page} kind={page} memberId={param}/>;
  else if (page === 'reports') content = <ReportsPage/>;
  else content = <section className="panel form-panel"><h1>Sayfa bulunamadı</h1><a href="#home" className="button primary">Genel Bakış’a dön</a></section>;
  return <DashboardLayout page={page}>{content}</DashboardLayout>;
}
