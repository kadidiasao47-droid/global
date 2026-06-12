import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './Composants/Common/PrivateRoute';

// Pages d'authentification
import Connexion from './Composants/Pages/Connexion';
import Register from './Composants/Pages/Register';
import SuperAdminLogin from './Composants/Pages/SuperAdminLogin';
import SuperAdminDashboard from './Composants/Pages/Dashboard/SuperAdminDashboard';

// Dashboards
import EleveDashboard from './Composants/Pages/Dashboard/EleveDashboard';
import ProfesseurDashboard from './Composants/Pages/Dashboard/ProfesseurDashboard';
import AdminDashboard from './Composants/Pages/Dashboard/AdminDashboard';
import ParentDashboard from './Composants/Pages/Dashboard/ParentDashboard';

// Pages communes
import SujetsCorriges from './Composants/Pages/SujetsCorriges';

// Pages Élève
import NotesEleve from './Composants/Pages/Eleve/Notes';
import MoyennesEleve from './Composants/Pages/Eleve/Moyennes';
import EmploiDuTempsEleve from './Composants/Pages/Eleve/EmploiDuTemps';

// Pages Professeur
import ClassesProfesseur from './Composants/Pages/Professeur/Classes';
import NotesProfesseur from './Composants/Pages/Professeur/Notes';
import ObservationsProfesseur from './Composants/Pages/Professeur/Observations';
import EpreuvesProfesseur from './Composants/Pages/Professeur/Epreuves';
import EmploiDuTempsProfesseur from './Composants/Pages/Professeur/EmploiDuTemps';

// Pages Parent
import NotesParent from './Composants/Pages/Parent/Notes';
import ObservationsParent from './Composants/Pages/Parent/Observations';
import NotificationsParent from './Composants/Pages/Parent/Notifications';

// Pages Admin
import ClassesAdmin from './Composants/Pages/Admin/Classes';
import ElevesAdmin from './Composants/Pages/Admin/Eleves';
import ProfesseursAdmin from './Composants/Pages/Admin/Professeurs';
import EpreuvesAdmin from './Composants/Pages/Admin/Epreuves';
import CodesAdmin from './Composants/Pages/Admin/Codes';
import ParentsAdmin from './Composants/Pages/Admin/Parents';
import EmploiDuTempsAdmin from './Composants/Pages/Admin/EmploiDuTemps';
import StatistiquesAdmin from './Composants/Pages/Admin/Statistiques';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>

          {/* ── Routes publiques ── */}
          <Route path="/" element={<Navigate to="/connexion" />} />
          <Route path="/connexion" element={<Connexion />} />
          <Route path="/register" element={<Register />} />
          <Route path="/superadmin/login" element={<SuperAdminLogin />} />
          <Route path="/superadmin/dashboard" element={
            <PrivateRoute role="superadmin"><SuperAdminDashboard /></PrivateRoute>
          } />

          {/* ── Routes Élève ── */}
          <Route path="/dashboard/eleve" element={
            <PrivateRoute role="eleve"><EleveDashboard /></PrivateRoute>
          } />
          <Route path="/eleve/notes" element={
            <PrivateRoute role="eleve"><NotesEleve /></PrivateRoute>
          } />
          <Route path="/eleve/moyennes" element={
            <PrivateRoute role="eleve"><MoyennesEleve /></PrivateRoute>
          } />
          <Route path="/eleve/epreuves" element={
            <PrivateRoute role="eleve"><SujetsCorriges /></PrivateRoute>
          } />
          <Route path="/eleve/emploi-du-temps" element={
            <PrivateRoute role="eleve"><EmploiDuTempsEleve /></PrivateRoute>
          } />

          {/* ── Routes Professeur ── */}
          <Route path="/dashboard/professeur" element={
            <PrivateRoute role="professeur"><ProfesseurDashboard /></PrivateRoute>
          } />
          <Route path="/professeur/classes" element={
            <PrivateRoute role="professeur"><ClassesProfesseur /></PrivateRoute>
          } />
          <Route path="/professeur/notes" element={
            <PrivateRoute role="professeur"><NotesProfesseur /></PrivateRoute>
          } />
          <Route path="/professeur/observations" element={
            <PrivateRoute role="professeur"><ObservationsProfesseur /></PrivateRoute>
          } />
          <Route path="/professeur/epreuves" element={
            <PrivateRoute role="professeur"><EpreuvesProfesseur /></PrivateRoute>
          } />
          <Route path="/professeur/emploi-du-temps" element={
            <PrivateRoute role="professeur"><EmploiDuTempsProfesseur /></PrivateRoute>
          } />

          {/* ── Routes Parent ── */}
          <Route path="/dashboard/parent" element={
            <PrivateRoute role="parent"><ParentDashboard /></PrivateRoute>
          } />
          <Route path="/parent/notes" element={
            <PrivateRoute role="parent"><NotesParent /></PrivateRoute>
          } />
          <Route path="/parent/observations" element={
            <PrivateRoute role="parent"><ObservationsParent /></PrivateRoute>
          } />
          <Route path="/parent/notifications" element={
            <PrivateRoute role="parent"><NotificationsParent /></PrivateRoute>
          } />

          {/* ── Routes Admin ── */}
          <Route path="/dashboard/admin" element={
            <PrivateRoute role="admin"><AdminDashboard /></PrivateRoute>
          } />
          <Route path="/admin/classes" element={
            <PrivateRoute role="admin"><ClassesAdmin /></PrivateRoute>
          } />
          <Route path="/admin/eleves" element={
            <PrivateRoute role="admin"><ElevesAdmin /></PrivateRoute>
          } />
          <Route path="/admin/professeurs" element={
            <PrivateRoute role="admin"><ProfesseursAdmin /></PrivateRoute>
          } />
          <Route path="/admin/epreuves" element={
            <PrivateRoute role="admin"><EpreuvesAdmin /></PrivateRoute>
          } />
          <Route path="/admin/codes" element={
            <PrivateRoute role="admin"><CodesAdmin /></PrivateRoute>
          } />
          <Route path="/admin/parents" element={
            <PrivateRoute role="admin"><ParentsAdmin /></PrivateRoute>
          } />
          <Route path="/admin/emploi-du-temps" element={
            <PrivateRoute role="admin"><EmploiDuTempsAdmin /></PrivateRoute>
          } />
          <Route path="/admin/statistiques" element={
            <PrivateRoute role="admin"><StatistiquesAdmin /></PrivateRoute>
          } />

        </Routes>
      </Router>
    </AuthProvider>
  );
}