import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { PageLoader } from '@/components/ui';
import { ROUTES } from '@constants';
import { isHackathonRouteUnlocked } from '@data/hackathonData';

const ALLOWED_ROLES = {
  authenticated: ['participant', 'judge', 'organizer', 'admin'],
  competitor: ['participant', 'organizer', 'admin'],
  judge: ['judge', 'organizer', 'admin'],
  organizer: ['organizer', 'admin'],
  admin: ['admin'],
};

export function hasRequiredRole(role, requiredRole) {
  if (!requiredRole) return true;
  if (!role) return false;
  const allowed = ALLOWED_ROLES[requiredRole] || [];
  return allowed.includes(role);
}

/**
 * Frontend UX guard for role-restricted Hackathon routes.
 * Authorization is enforced by the backend RBAC dependencies.
 */
export function RoleRoute({ requiredRole, availableFrom, lockedToast, children }) {
  const { loading, isAuthenticated, userProfile } = useAuth();

  if (loading) {
    return <PageLoader />;
  }

  const role = userProfile?.role;
  if (availableFrom && !isHackathonRouteUnlocked(availableFrom, role)) {
    return (
      <Navigate
        to={ROUTES.HACKATHON.ROOT}
        replace
        state={{
          toast: lockedToast || {
            type: 'info',
            title: 'Sección aún no habilitada',
            message: 'Esta sección estará disponible en la fecha oficial del cronograma.',
          },
        }}
      />
    );
  }

  if (!isAuthenticated || !hasRequiredRole(role, requiredRole)) {
    const roleLabel =
      requiredRole === 'judge' ? 'jurado o staff' : 'organizador / staff';
    return (
      <Navigate
        to={ROUTES.HOME}
        replace
        state={{
          toast: {
            type: 'warning',
            title: 'Acceso restringido',
            message: !isAuthenticated
              ? 'Inicia sesión con una cuenta autorizada para acceder a esta sección.'
              : `Tu rol actual no tiene acceso a esta sección (requiere ${roleLabel}).`,
          },
        }}
      />
    );
  }

  return children;
}
