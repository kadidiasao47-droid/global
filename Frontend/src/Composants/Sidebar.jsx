import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../api/api';
import { getSidebarTheme } from '../theme/sidebarThemes';

export default function Sidebar({ role, nom }) {
  const { deconnexion } = useAuth();
  const navigate = useNavigate();
  const theme = getSidebarTheme(role);

  const getNavLinks = () => {
    if (role === 'eleve') return [
      { to: '/dashboard/eleve', label: 'Tableau de bord', icon: '📊' },
      { to: '/eleve/epreuves', label: 'Sujets & Corrigés', icon: '📚' },
      { to: '/eleve/notes', label: 'Mes notes', icon: '📝' },
      { to: '/eleve/moyennes', label: 'Mes moyennes', icon: '📈' },
      { to: '/eleve/emploi-du-temps', label: 'Emploi du temps', icon: '📅' },
    ];

    if (role === 'parent') return [
      { to: '/dashboard/parent', label: 'Tableau de bord', icon: '📊' },
      { to: '/parent/notes', label: 'Notes', icon: '📝' },
      { to: '/parent/observations', label: 'Observations', icon: '💬' },
      { to: '/parent/notifications', label: 'Notifications', icon: '🔔' },
    ];

    if (role === 'professeur') return [
      { to: '/dashboard/professeur', label: 'Tableau de bord', icon: '📊' },
      { to: '/professeur/classes', label: 'Mes classes', icon: '🏫' },
      { to: '/professeur/notes', label: 'Saisie des notes', icon: '📝' },
      { to: '/professeur/observations', label: 'Observations', icon: '💬' },
      { to: '/professeur/epreuves', label: 'Mes épreuves', icon: '📚' },
      { to: '/professeur/emploi-du-temps', label: 'Emploi du temps', icon: '📅' },
    ];

    if (role === 'admin') return [
      { to: '/dashboard/admin', label: 'Tableau de bord', icon: '📊' },
      { to: '/admin/classes', label: 'Classes', icon: '🏫' },
      { to: '/admin/eleves', label: 'Élèves', icon: '👨‍🎓' },
      { to: '/admin/professeurs', label: 'Professeurs', icon: '👨‍🏫' },
      { to: '/admin/epreuves', label: 'Épreuves', icon: '📚' },
      { to: '/admin/emploi-du-temps', label: 'Emploi du temps', icon: '📅' },
      { to: '/admin/codes', label: "Codes d'accès", icon: '🔑' },
      { to: '/admin/parents', label: 'Parents', icon: '👨‍👩‍👧' },
      { to: '/admin/statistiques', label: 'Statistiques', icon: '📈' },
    ];

    return [];
  };

  const handleDeconnexion = async () => {
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      await authService.deconnexion(refreshToken);
    } catch (err) {
      console.error('Erreur déconnexion', err);
    } finally {
      deconnexion();
      navigate('/connexion');
    }
  };

  const roleLabel = {
    eleve: 'Élève',
    parent: 'Parent',
    professeur: 'Professeur',
    admin: 'Administrateur',
  };

  const navLinkStyle = (isActive) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '11px 16px',
    borderRadius: 12,
    fontSize: 13,
    fontWeight: isActive ? 700 : 400,
    textDecoration: 'none',
    transition: 'all 0.2s ease',
    background: isActive ? theme.activeBackground : 'transparent',
    borderLeft: isActive ? `3px solid ${theme.activeBorder}` : '3px solid transparent',
    color: isActive ? '#FFFFFF' : 'rgba(255,255,255,0.65)',
  });

  return (
    <div
      className="hidden md:flex shrink-0 flex-col justify-between min-h-screen p-6"
      style={{
        width: 256,
        background: theme.background,
        borderRight: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      <div>
        <div className="mb-10 px-2">
          <h2 className="text-xl font-black tracking-wider text-white">
            EDU<span style={{ color: theme.logoAccent }}>CONNECT</span>
          </h2>
          <p
            className="text-[10px] font-bold uppercase tracking-widest mt-0.5"
            style={{ color: theme.subtitleColor }}
          >
            {theme.label}
          </p>
        </div>

        <nav className="space-y-1">
          {getNavLinks().map((link) => (
            <NavLink key={link.to} to={link.to} style={({ isActive }) => navLinkStyle(isActive)}>
              <span className="text-base">{link.icon}</span>
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="flex flex-col gap-3 pt-5" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <div
          className="p-3 rounded-xl"
          style={{
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <div
            className="text-[10px] font-bold uppercase tracking-wider"
            style={{ color: theme.subtitleColor }}
          >
            Espace {roleLabel[role] || role}
          </div>
          <div className="text-sm font-semibold text-white truncate mt-0.5">
            {nom || 'Utilisateur'}
          </div>
        </div>

        <button
          onClick={handleDeconnexion}
          className="flex items-center space-x-3 py-2.5 px-4 rounded-xl text-sm font-bold transition-all duration-200 w-full text-left"
          style={{ color: '#FCA5A5' }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(239,68,68,0.15)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
        >
          <span>🚪</span>
          <span>Déconnexion</span>
        </button>
      </div>
    </div>
  );
}
