import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { NAV_LINKS } from '@/data/navigationData';
import { ROUTES } from '@constants';

const BASE_TITLE = 'AWS SBG | Universidad de Guayaquil';

export function useDocumentTitle() {
  const location = useLocation();

  useEffect(() => {
    // Normalización de ruta canónica
    const cleanPath = location.pathname.length > 1 ? location.pathname.replace(/\/+$/, '') : location.pathname;
    const matched = NAV_LINKS.find((item) => item.path === cleanPath);

    if (matched && matched.label) {
      if (cleanPath === ROUTES.HOME) {
        document.title = BASE_TITLE;
      } else {
        document.title = `${matched.label} | AWS SBG UG`;
      }
    } else if (cleanPath === ROUTES.NOT_FOUND) {
      document.title = '404 - Página no encontrada | AWS SBG UG';
    } else {
      document.title = BASE_TITLE;
    }
  }, [location.pathname]);
}
