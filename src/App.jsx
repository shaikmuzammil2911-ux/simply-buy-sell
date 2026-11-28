import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import FloatingActions from './components/FloatingActions';
import Modals from './components/Modals';
import AuthModal from './components/AuthModal';
import { useApp } from './context/AppContext';

// Pages
import Home from './pages/Home';
import Motto from './pages/Motto';
import BuyProperty from './pages/BuyProperty';
import ResidentialPlots from './pages/ResidentialPlots';
import CommercialPlots from './pages/CommercialPlots';
import MapPage from './pages/MapPage';
import PlotIntelligence from './pages/PlotIntelligence';
import ComparePlots from './pages/ComparePlots';
import MarketInsights from './pages/MarketInsights';
import VillageExplorer from './pages/VillageExplorer';
import SellProperty from './pages/SellProperty';
import OpenProperties from './pages/OpenProperties';
import BuyersChoice from './pages/BuyersChoice';
import PropertyDetail from './pages/PropertyDetail';
import ServiceDetail from './pages/ServiceDetail';
import Contact from './pages/Contact';
import AdminDashboard from './pages/Admin/AdminDashboard';
import NotFound from './pages/NotFound';

// Scroll to top helper on navigation
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}

export default function App() {
  const { openAuthModal } = useApp();

  // Detect password reset token in URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const resetToken = params.get('reset_token');
    const email = params.get('email');
    if (resetToken) {
      openAuthModal('reset_password', { resetToken, email });
    }
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-800">
      <ScrollToTop />
      <Header />
      
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/motto" element={<Motto />} />
          
          {/* Property Discovery & Core Routes */}
          <Route path="/buy" element={<BuyProperty />} />
          <Route path="/buy-property" element={<BuyProperty />} />
          <Route path="/residential-plots" element={<ResidentialPlots />} />
          <Route path="/commercial-plots" element={<CommercialPlots />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/plot-intelligence" element={<PlotIntelligence />} />
          <Route path="/compare-plots" element={<ComparePlots />} />
          <Route path="/market-insights" element={<MarketInsights />} />
          <Route path="/locations/:village" element={<VillageExplorer />} />
          
          {/* Sell & Listings */}
          <Route path="/sell" element={<SellProperty />} />
          <Route path="/sell-property" element={<SellProperty />} />
          <Route path="/open-properties" element={<OpenProperties />} />
          <Route path="/buyers-choice" element={<BuyersChoice />} />
          <Route path="/properties" element={<BuyProperty />} />
          <Route path="/property/:id" element={<PropertyDetail />} />
          <Route path="/properties/:id" element={<PropertyDetail />} />
          <Route path="/services/:slug" element={<ServiceDetail />} />
          <Route path="/contact" element={<Contact />} />
          
          {/* Admin (Hidden from public navigation) */}
          <Route path="/admin" element={<AdminDashboard />} />
          
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />
      <FloatingActions />
      <Modals />
      <AuthModal />
    </div>
  );
}
