// Adresin # işaretinden sonraki kısmına göre görüntülenecek sayfayı seçer.
import { useEffect, useState } from 'react';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import { navigation } from './components/Sidebar.jsx';
import HomePage from './pages/HomePage.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import SessionsPage from './pages/SessionsPage.jsx';
import MembersPage from './pages/MembersPage.jsx';
import MemberRecordsPage from './pages/MemberRecordsPage.jsx';

export default function App() {
  const [route, setRoute] = useState(window.location.hash.slice(1) || 'home');
  useEffect(() => {
    const navigate = () => { setRoute(window.location.hash.slice(1) || 'home'); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  const [page, memberId] = route.split('/');
  useEffect(() => { document.title = `${navigation.find(([id]) => id === page)?.[1] || 'Sayfa bulunamadı'} · Studio`; }, [page]);
  let content;
  if (page === 'home') content = <HomePage/>;
  else if (['rooms', 'trainers', 'lessons'].includes(page)) content = <CatalogPage key={page} kind={page}/>;
  else if (page === 'sessions') content = <SessionsPage key={route} startCreating={memberId === 'new'}/>;
  else if (page === 'members') content = <MembersPage key={route} startCreating={memberId === 'new'}/>;
  else if (['registrations', 'dues'].includes(page)) content = <MemberRecordsPage key={page} kind={page} memberId={memberId}/>;
  else content = <section className="panel form-panel"><h1>Sayfa bulunamadı</h1><a href="#home" className="button primary">Genel Bakış’a dön</a></section>;
  return <DashboardLayout page={page}>{content}</DashboardLayout>;
}
