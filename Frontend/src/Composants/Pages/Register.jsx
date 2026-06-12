import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import InputField from '../InputField';
import { authService } from '../../api/api';
import ImgConnect from "../../assets/ImgConnect.png";
import ImgLivre from "../../assets/livre.png";

export default function Register() {
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmerPassword, setConfirmerPassword] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!nom || !prenom || !email || !password || !confirmerPassword || !accessCode) {
      setError("Tous les champs sont obligatoires.");
      return;
    }
    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (password !== confirmerPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    setError('');
    setLoading(true);

    try {
      await authService.inscription({
        nom,
        prenom,
        email,
        mot_de_passe: password,
        confirmer_mot_de_passe: confirmerPassword,
        code_acces: accessCode,
      });

      setSuccess("Inscription réussie ! Redirection vers la connexion...");
      setTimeout(() => navigate('/connexion'), 2000);

    } catch (err) {
      const data = err.response?.data;
      if (data) {
        const messages = Object.values(data).flat().join(' ');
        setError(messages);
      } else {
        setError("Une erreur est survenue. Veuillez réessayer.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2 bg-gray-50">

      {/* CÔTÉ GAUCHE */}
      <div className="flex flex-col justify-center px-8 sm:px-16 lg:px-24 bg-white shadow-xl">
        <div className="max-w-md w-full mx-auto flex flex-col items-center">

          <div className="mb-6 w-full text-center flex flex-col items-center">
            <img src={ImgLivre} alt="Logo" className="w-24 h-auto mb-4 object-contain" />
            <h1 className="text-3xl font-extrabold text-blue-900 tracking-tight uppercase">EduConnect</h1>
            <p className="text-sm text-cyan-600 font-semibold uppercase tracking-wider mt-1">Gestion Scolaire</p>
            <h2 className="text-xl font-bold text-gray-700 mt-6">Créer un compte</h2>
            <p className="text-xs text-gray-500 mt-1">Utilisez le code d'accès fourni par votre établissement.</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-md border border-red-200 w-full text-center">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 p-3 bg-green-50 text-green-600 text-sm rounded-md border border-green-200 w-full text-center">
              {success}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4 w-full text-left">

            <div className="grid grid-cols-2 gap-4">
              <InputField
                label="Prénom"
                type="text"
                value={prenom}
                onChange={(e) => setPrenom(e.target.value)}
                placeholder="Votre prénom"
              />
              <InputField
                label="Nom"
                type="text"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                placeholder="Votre nom"
              />
            </div>

            <InputField
              label="Adresse Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="exemple@ecole.com"
            />

            <InputField
              label="Code d'accès"
              type="text"
              value={accessCode}
              onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
              placeholder="Ex: EDU-XXXXXXXX"
            />

            <InputField
              label="Mot de passe"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 caractères"
            />

            <InputField
              label="Confirmer le mot de passe"
              type="password"
              value={confirmerPassword}
              onChange={(e) => setConfirmerPassword(e.target.value)}
              placeholder="Retapez votre mot de passe"
            />

            <button
              type="submit"
              disabled={loading}
              className={`w-full text-white font-bold py-3 px-4 rounded-lg shadow-md transition-all mt-6 ${
                loading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {loading ? "Inscription en cours..." : "S'inscrire"}
            </button>
          </form>

          <div className="text-center mt-8 text-sm text-gray-500 w-full">
            Déjà un compte ?{' '}
            <Link to="/connexion" className="text-blue-600 hover:underline font-semibold">
              Se connecter
            </Link>
          </div>
        </div>
      </div>

      {/* CÔTÉ DROIT */}
      <div
        className="hidden md:flex flex-col justify-end items-center p-12 bg-cover bg-center bg-no-repeat relative overflow-hidden"
        style={{ backgroundImage: `url(${ImgConnect})` }}
      >
        <div className="absolute inset-0 bg-black/20 z-0"></div>
      </div>

    </div>
  );
}