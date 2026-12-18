import React, { useState, useEffect, lazy, Suspense } from 'react';
import AppShell from './components/layout/AppShell';
import PageSkeleton from './components/ui/PageSkeleton';

// Lazy-loaded pages (code splitting per route)
const HomePage = lazy(() => import('./pages/HomePage'));
const GradePage = lazy(() => import('./pages/GradePage'));
const WarmupsPage = lazy(() => import('./pages/WarmupsPage'));
const MinibooksPage = lazy(() => import('./pages/MinibooksPage'));
const DigitalModulesPage = lazy(() => import('./pages/DigitalModulesPage'));
const AbcMousePage = lazy(() => import('./pages/AbcMousePage'));
const OthersPage = lazy(() => import('./pages/OthersPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const CreditsPage = lazy(() => import('./pages/CreditsPage'));
const MediaModal = lazy(() => import('./components/media/MediaModal'));

// Dynamic JSON loaders for grades (loaded on demand and cached in memory)
const GRADE_DATA_LOADERS = {
  primero: () => import('./data/primero.json'),
  segundo: () => import('./data/segundo.json'),
  tercero: () => import('./data/tercero.json'),
  cuarto: () => import('./data/cuarto.json'),
  quinto: () => import('./data/quinto.json'),
  sexto: () => import('./data/sexto.json')
};

const gradeDataCache = new Map();

function LazyGradeRoute({ gradeKey, onSelectMedia }) {
  const [gradeData, setGradeData] = useState(() => gradeDataCache.get(gradeKey) || null);

  useEffect(() => {
    let cancelled = false;
    if (gradeDataCache.has(gradeKey)) {
      setGradeData(gradeDataCache.get(gradeKey));
      return;
    }

    setGradeData(null);
    const loader = GRADE_DATA_LOADERS[gradeKey];
    if (loader) {
      loader().then((mod) => {
        const data = mod.default || mod;
        gradeDataCache.set(gradeKey, data);
        if (!cancelled) {
          setGradeData(data);
        }
      });
    }

    return () => {
      cancelled = true;
    };
  }, [gradeKey]);

  if (!gradeData) {
    return <PageSkeleton />;
  }

  return <GradePage gradeData={gradeData} onSelectMedia={onSelectMedia} />;
}

export default function App() {
  const [currentPage, setCurrentPage] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    return hash || 'index';
  });

  const [activeMedia, setActiveMedia] = useState(null);

  // Sync hash with browser navigation
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash) {
        setCurrentPage(hash);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavigate = (pageId) => {
    setCurrentPage(pageId);
    window.location.hash = pageId;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectMedia = (mediaItem) => {
    setActiveMedia(mediaItem);
  };

  const handleCloseModal = () => {
    setActiveMedia(null);
  };

  const renderContent = () => {
    if (currentPage === 'index') {
      return <HomePage onSelectMedia={handleSelectMedia} />;
    }
    if (GRADE_DATA_LOADERS[currentPage]) {
      return (
        <LazyGradeRoute
          gradeKey={currentPage}
          onSelectMedia={handleSelectMedia}
        />
      );
    }
    switch (currentPage) {
      case 'warmups':
        return <WarmupsPage onSelectMedia={handleSelectMedia} />;
      case 'minibooks':
        return <MinibooksPage />;
      case 'digital_modules':
        return <DigitalModulesPage />;
      case 'ABCmouse':
        return <AbcMousePage onSelectMedia={handleSelectMedia} />;
      case 'otros':
        return <OthersPage onSelectMedia={handleSelectMedia} />;
      case 'contacto':
        return <ContactPage />;
      case 'creditos':
        return <CreditsPage />;
      default:
        return <HomePage onSelectMedia={handleSelectMedia} />;
    }
  };

  return (
    <AppShell
      currentPage={currentPage}
      onNavigate={handleNavigate}
      modal={
        activeMedia ? (
          <Suspense fallback={null}>
            <MediaModal
              media={activeMedia}
              onClose={handleCloseModal}
              modalTitle="Resource"
            />
          </Suspense>
        ) : null
      }
    >
      <Suspense fallback={<PageSkeleton />}>
        {renderContent()}
      </Suspense>
    </AppShell>
  );
}
