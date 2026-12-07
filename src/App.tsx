import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { FavoritesProvider } from './context/FavoritesProvider';
import Home from './pages/Home';
import SearchResults from './pages/SearchResults';
import AllCategories from './pages/AllCategories';
import NewProviders from './pages/NewProviders';
import Favorites from './pages/Favorites';
import Login from './pages/Login';
import RegisterClient from './pages/RegisterClient';
import ProviderProfile from './pages/ProviderProfile';
import BecomeProviderStep1 from './pages/BecomeProviderStep1';
import BecomeProviderStep2 from './pages/BecomeProviderStep2';
import BecomeProviderStep3 from './pages/BecomeProviderStep3';
import ProviderDashboard from './pages/ProviderDashboard';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <BrowserRouter>
      <FavoritesProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/recherche" element={<SearchResults />} />
          <Route path="/categories" element={<AllCategories />} />
          <Route path="/nouveaux-prestataires" element={<NewProviders />} />
          <Route path="/favoris" element={<Favorites />} />
          {/* Tant qu'aucune session n'existe, « Profil » mène à la connexion ; la page du compte viendra avec Supabase */}
          <Route path="/profil" element={<Navigate to="/connexion" replace />} />
          <Route path="/connexion" element={<Login />} />
          <Route path="/inscription" element={<RegisterClient />} />
          {/* Route statique déclarée avant la route dynamique /prestataire/:id */}
          <Route path="/prestataire/dashboard" element={<ProviderDashboard />} />
          <Route path="/prestataire/:id" element={<ProviderProfile />} />
          <Route path="/devenir-prestataire" element={<BecomeProviderStep1 />} />
          <Route path="/devenir-prestataire/activite" element={<BecomeProviderStep2 />} />
          <Route path="/devenir-prestataire/portfolio" element={<BecomeProviderStep3 />} />
          {/* Back-office : aucun lien dans l'interface publique */}
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </FavoritesProvider>
    </BrowserRouter>
  );
}

export default App;