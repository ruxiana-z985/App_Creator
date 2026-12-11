/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { HashRouter, Route, Routes } from 'react-router-dom';
import { PreferencesProvider } from './context/PreferencesContext';
import { Navigation } from './components/ui/Navigation';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';
import { HomePage } from './pages/HomePage';
import { LessonPage } from './pages/LessonPage';
import { DesignGalleryPage } from './pages/DesignGalleryPage';
import { PrototypePage } from './pages/PrototypePage';
import { FacilitatorPage } from './pages/FacilitatorPage';

export default function App() {
  return (
    <PreferencesProvider>
      <HashRouter>
        <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
          <Navigation />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/lesson" element={<LessonPage />} />
            <Route path="/design" element={<DesignGalleryPage />} />
            <Route path="/prototype" element={<PrototypePage />} />
            <Route path="/facilitator" element={<FacilitatorPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
          <OfflineIndicator />
        </div>
      </HashRouter>
    </PreferencesProvider>
  );
}
