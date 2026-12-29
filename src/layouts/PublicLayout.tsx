import { Outlet } from 'react-router-dom';
import Header from '../components/layout/Header';
import '../components/vitrine/vitrine.css';

const PublicLayout = () => (
  <div className="vt">
    <a href="#contenu" className="vt-bouton vt-evitement">Aller au contenu</a>
    <Header />
    <main id="contenu" tabIndex={-1} style={{ outline: 'none' }}><Outlet /></main>
  </div>
);

export default PublicLayout;
