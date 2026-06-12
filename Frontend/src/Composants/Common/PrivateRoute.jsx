import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const PrivateRoute = ({ children, role }) => {
  const { utilisateur, chargement } = useAuth();

  if (chargement) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!utilisateur) {
    return <Navigate to="/connexion" />;
  }

  if (role && utilisateur.role !== role) {
    const dashboardRoutes = {
      eleve: '/dashboard/eleve',
      parent: '/dashboard/parent',
      professeur: '/dashboard/professeur',
      admin: '/dashboard/admin',
      superadmin: '/superadmin/dashboard',
    };
    return <Navigate to={dashboardRoutes[utilisateur.role] || '/connexion'} />;
  }

  return children;
};

export default PrivateRoute;