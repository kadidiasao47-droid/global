import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import InputField from '../InputField';
import RoleCard from '../RoleCard';
import { authService } from '../../api/api';
import { useAuth } from '../../context/AuthContext';
import ImgConnect from "../../assets/ImgConnect.png";
import ImgLivre from "../../assets/livre.png";
import { User, Users, Shield, UserPen } from 'lucide-react';

export default function Connexion() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { connexion } = useAuth();

  // Correspondance entre rôle affiché et rôle backend
  const roleMapping = {
    'Élève': 'eleve',
    'Parent': 'parent',
    'Professeur': 'professeur',
    'Admin': 'admin',
  };

  const redirigerSelonRole = (role) => {
    const routes = {
      'eleve': '/dashboard/eleve',
      'parent': '/dashboard/parent',
      'professeur': '/dashboard/professeur',
      'admin': '/dashboard/admin',
    };
    navigate(routes[role] || '/connexion');
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      setError("Veuillez saisir votre email et votre mot de passe.");
      return;
    }
    if (!selectedRole) {
      setError("Veuillez choisir un rôle pour vous connecter.");
      return;
    }

    setError('');
    setLoading(true);

    try {
      const reponse = await authService.connexion({
        email: email,
        mot_de_passe: password,
      });

      const data = reponse.data;

      // Vérifier que le rôle sélectionné correspond au rôle du compte
      const roleBackend = roleMapping[selectedRole];
      if (data.role !== roleBackend) {
        setError(`Ce compte n'est pas un compte ${selectedRole}.`);
        setLoading(false);
        return;
      }

      // Sauvegarder dans le contexte et localStorage
      connexion(data);

      // Rediriger selon le rôle
      redirigerSelonRole(data.role);

    } catch (err) {
      const message = err.response?.data?.erreur || "Email ou mot de passe incorrect.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2 bg-gray-50">

      {/* CÔTÉ GAUCHE : Formulaire */}
      <div className="flex flex-col justify-center px-8 sm:px-16 lg:px-24 bg-white shadow-xl">
        <div className="max-w-md w-full mx-auto flex flex-col items-center">

          {/* En-tête */}
          <div className="mb-6 w-full text-center flex flex-col items-center">
            <img
              src={ImgLivre}
              alt="Logo EduConnect"
              className="w-24 h-auto mb-4 object-contain"
            />
            <h1 className="text-3xl font-extrabold text-blue-900 tracking-tight uppercase">
              EduConnect
            </h1>
            <p className="text-sm text-cyan-600 font-semibold uppercase tracking-wider mt-1">
              Gestion Scolaire
            </p>
            <h2 className="text-xl font-bold text-gray-700 mt-6">
              Connexion à votre compte
            </h2>
          </div>

          {/* Message d'erreur */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-md border border-red-200 w-full text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 w-full text-left">

            {/* Email */}
            <div>
              <InputField
                label="Adresse email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="exemple@ecole.com"
              />
            </div>

            {/* Mot de passe */}
            <div>
              <InputField
                label="Mot de passe"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
              <div className="text-right mt-1">
                <a href="#forget" className="text-xs text-gray-500 hover:text-blue-600">
                  Mot de passe oublié ?
                </a>
              </div>
            </div>

            {/* Sélection du rôle */}
            <div className="pt-2">
              <label className="block text-sm font-medium text-gray-700 mb-3 text-center">
                Choisir un rôle
              </label>
              <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
                <RoleCard
                  role="Élève"
                  icon={<User className="w-8 h-8 mx-auto text-green-600" />}
                  selected={selectedRole === 'Élève'}
                  onClick={() => setSelectedRole('Élève')}
                />
                <RoleCard
                  role="Parent"
                  icon={<Users className="w-8 h-8 mx-auto text-orange-500" />}
                  selected={selectedRole === 'Parent'}
                  onClick={() => setSelectedRole('Parent')}
                />
                <RoleCard
                  role="Admin"
                  icon={<Shield className="w-8 h-8 mx-auto text-blue-600" />}
                  selected={selectedRole === 'Admin'}
                  onClick={() => setSelectedRole('Admin')}
                />
                <RoleCard
                  role="Professeur"
                  icon={<UserPen className="w-8 h-8 mx-auto text-purple-600" />}
                  selected={selectedRole === 'Professeur'}
                  onClick={() => setSelectedRole('Professeur')}
                />
              </div>
            </div>

            {/* Bouton connexion */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full text-white font-bold py-3 px-4 rounded-lg shadow-md transition-all mt-6 ${
                loading
                  ? 'bg-blue-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {loading ? "Connexion en cours..." : "Se connecter"}
            </button>
          </form>

          {/* Lien inscription */}
          <div className="text-center mt-8 text-sm text-gray-500 w-full">
            Nouveau sur EduConnect ?{' '}
            <Link to="/register" className="text-blue-600 hover:underline font-semibold">
              Créer un compte
            </Link>
          </div>

{/* Accèss super admin */}
<div className="text-center mt-4 text-xs text-gray-400">
  <a href="/superadmin/login" className="hover:text-gray-600">
    Accès administration →
  </a>
</div>

        </div>
      </div>

      {/* CÔTÉ DROIT : Image */}
      <div
        className="hidden md:flex flex-col justify-end items-center p-12 bg-cover bg-center bg-no-repeat relative overflow-hidden"
        style={{ backgroundImage: `url(${ImgConnect})` }}
      >
        <div className="absolute inset-0 bg-black/20 z-0"></div>
        <div className="max-w-md space-y-3 z-10 relative text-center">
          <p className="text-white text-lg font-medium drop-shadow-md leading-relaxed">
            Votre plateforme moderne de suivi, de gestion des notes et de communication scolaire en temps réel.
          </p>
        </div>
      </div>

    </div>
  );
}