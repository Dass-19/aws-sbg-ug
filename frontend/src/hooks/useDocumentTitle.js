import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { NAV_LINKS } from '@/data/navigationData';

export function useDocumentTitle() {
  const location = useLocation();

  useEffect(() => {
    const matched = NAV_LINKS.find((item) => item.path === location.pathname);
    if (matched && matched.label) {
      document.title = matched.label;
    } else if (location.pathname === '/') {
      document.title = 'Home';
    } else {
      document.title = 'Página no encontrada';
    }
  }, [location.pathname]);
}
