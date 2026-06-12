/**
 * Couleurs sidebar par rôle — alignées sur les maquettes Figma / dashboards.
 */
export const sidebarThemes = {
  eleve: {
    label: 'Espace Élève',
    background: '#0345f8',
    activeBackground: 'rgba(255,255,255,0.15)',
    activeBorder: '#60A5FA',
    accent: '#60A5FA',
    logoAccent: '#FFFFFF',
    subtitleColor: 'rgba(255,255,255,0.5)',
  },
  professeur: {
    label: 'Professeur',
    background: 'linear-gradient(180deg, #1E3A8A 0%, #1E40AF 100%)',
    activeBackground: 'rgba(255,255,255,0.15)',
    activeBorder: '#FCD34D',
    accent: '#FCD34D',
    logoAccent: '#FCD34D',
    subtitleColor: 'rgba(255,255,255,0.5)',
  },
  parent: {
    label: 'Espace Parent',
    background: 'linear-gradient(180deg, #1e0b66 0%, #3b0799 100%)',
    activeBackground: 'rgba(255,255,255,0.15)',
    activeBorder: '#E879F9',
    accent: '#E879F9',
    logoAccent: '#E879F9',
    subtitleColor: 'rgba(255,255,255,0.5)',
  },
  admin: {
    label: 'Administration',
    background: 'linear-gradient(180deg, #0F172A 0%, #1E293B 100%)',
    activeBackground: 'rgba(59,130,246,0.2)',
    activeBorder: '#3B82F6',
    accent: '#3B82F6',
    logoAccent: '#3B82F6',
    subtitleColor: 'rgba(255,255,255,0.4)',
  },
  superadmin: {
    label: 'Super Administration',
    background: 'linear-gradient(180deg, #0F172A 0%, #1E293B 100%)',
    activeBackground: 'rgba(245,158,11,0.2)',
    activeBorder: '#F59E0B',
    accent: '#F59E0B',
    logoAccent: '#F59E0B',
    subtitleColor: 'rgba(255,255,255,0.4)',
  },
};

export function getSidebarTheme(role) {
  return sidebarThemes[role] || sidebarThemes.eleve;
}
