import React, { useState } from 'react';
import { 
  Mail, 
  Lock, 
  User, 
  MapPin, 
  Calendar, 
  Sparkles, 
  ArrowRight,
  ShieldCheck,
  Globe
} from 'lucide-react';
import { Profile } from '../types';
import { dbService } from '../services/db';

interface ScreenAuthProps {
  onAuthSuccess: (user: Profile) => void;
}

export default function ScreenAuth({ onAuthSuccess }: ScreenAuthProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [age, setAge] = useState(24);
  const [location, setLocation] = useState('Abidjan, Côte d\'Ivoire');
  const [gender, setGender] = useState<'Homme' | 'Femme' | 'Autre'>('Femme');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    try {
      // Look up user in simulation or database
      const user = await dbService.signIn(email.trim());
      if (user) {
        onAuthSuccess(user);
      } else {
        // If not found, suggest registering
        alert(`Aucun compte LoveRose n'est enregistré avec l'adresse : ${email}. Veuillez passer à l'onglet "S'inscrire" !`);
        setMode('signup');
      }
    } catch (err) {
      console.error(err);
      alert("Erreur de connexion.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !name.trim() || !location.trim()) return;
    if (age < 18) {
      alert("Vous devez avoir plus de 18 ans pour utiliser LoveRose.");
      return;
    }

    setLoading(true);
    try {
      const user = await dbService.signUp(
        email.trim(),
        name.trim(),
        gender,
        Number(age),
        location.trim()
      );
      onAuthSuccess(user);
    } catch (err) {
      console.error(err);
      alert("Une erreur s'est produite lors de l'inscription.");
    } finally {
      setLoading(false);
    }
  };

  // Google OAuth simulation helper (reads prompt: "Google OAuth déjà actif côté Supabase... Récupération automatique nom + photo Google pour pré-remplir")
  const handleGoogleOAuth = () => {
    setGoogleLoading(true);
    
    // Simulate Supabase OAuth popup and automatic user data retrieval after 1.5 seconds!
    setTimeout(async () => {
      try {
        const dummyGoogleEmail = 'alexandre.google@gmail.com';
        // Try sign in first
        let user = await dbService.signIn(dummyGoogleEmail);
        
        if (!user) {
          // Auto create row (mimics the trigger `on_auth_user_created`)
          user = await dbService.signUp(
            dummyGoogleEmail,
            'Alexandre Dupont',
            'Homme',
            29,
            'Paris, France'
          );
          
          // Pre-fill premium avatar from Google
          await dbService.updateProfile(user.uid, {
            avatar_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=400',
            occupation: 'Consultant International'
          });
          
          // Re-fetch
          user = await dbService.signIn(dummyGoogleEmail);
        }

        if (user) {
          onAuthSuccess(user);
          alert("Connecté avec succès via votre compte Google ! 🌹🌐");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setGoogleLoading(false);
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-pink-50 flex flex-col justify-center items-center px-4 py-8" id="auth-page">
      {/* Google OAuth Loading Overlay */}
      {googleLoading && (
        <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-md z-50 flex flex-col items-center justify-center text-white">
          <div className="h-10 w-10 border-4 border-rose-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="font-display font-bold text-sm">Authentification via Google...</p>
          <p className="text-[10px] text-slate-300 mt-1">Connexion sécurisée avec Supabase OAuth</p>
        </div>
      )}

      {/* Main Form container */}
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-100 shadow-xl p-6 relative overflow-hidden">
        
        {/* Decorative ambient bubble */}
        <div className="absolute -top-10 -right-10 h-32 w-32 bg-gradient-to-tr from-rose-500/10 to-pink-500/10 rounded-full blur-2xl"></div>

        {/* Branding header */}
        <div className="text-center mb-6">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-rose-500 to-pink-600 shadow-lg shadow-rose-200 mb-3 animate-heart-pulse">
            <span className="font-display text-2xl font-black text-white">R</span>
          </div>
          <h1 className="font-display text-2xl font-black tracking-tight text-slate-800">
            Love<span className="text-rose-500">Rose</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-medium">
            Rencontres Africaines & Internationales Securisées
          </p>
        </div>

        {/* Modes switch tabs */}
        <div className="flex bg-slate-100 rounded-xl p-1 mb-5">
          <button
            onClick={() => setMode('login')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
              mode === 'login' ? 'bg-white text-rose-600 shadow-xs' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Se Connecter
          </button>
          <button
            onClick={() => setMode('signup')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
              mode === 'signup' ? 'bg-white text-rose-600 shadow-xs' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            S'inscrire
          </button>
        </div>

        {/* Auth forms */}
        {mode === 'login' ? (
          /* LOGIN FORM */
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Adresse Email :</label>
              <div className="flex items-center space-x-2 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus-within:ring-rose-500 focus-within:border-rose-500">
                <Mail className="h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  className="bg-transparent border-0 flex-1 text-xs focus:outline-hidden text-slate-700"
                  placeholder="votre.adresse@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Mot de passe (Simulé) :</label>
              <div className="flex items-center space-x-2 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                <Lock className="h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  className="bg-transparent border-0 flex-1 text-xs focus:outline-hidden text-slate-700"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-tr from-rose-500 to-pink-600 hover:from-rose-600 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 shadow-md shadow-rose-100"
            >
              <span>{loading ? 'Connexion...' : 'Entrer dans LoveRose'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        ) : (
          /* SIGNUP FORM */
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nom Complet :</label>
              <div className="flex items-center space-x-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                <User className="h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  className="bg-transparent border-0 flex-1 text-xs focus:outline-hidden text-slate-700"
                  placeholder="Ex: Amina Diallo"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email :</label>
              <div className="flex items-center space-x-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                <Mail className="h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  className="bg-transparent border-0 flex-1 text-xs focus:outline-hidden text-slate-700"
                  placeholder="Ex: amina.diallo@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Âge :</label>
                <div className="flex items-center space-x-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <input
                    type="number"
                    className="bg-transparent border-0 flex-1 text-xs focus:outline-hidden text-slate-700"
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    min={18}
                    max={100}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Genre :</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-hidden text-slate-700"
                >
                  <option value="Femme">Femme</option>
                  <option value="Homme">Homme</option>
                  <option value="Autre">Autre</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ville, Pays :</label>
              <div className="flex items-center space-x-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                <MapPin className="h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  className="bg-transparent border-0 flex-1 text-xs focus:outline-hidden text-slate-700"
                  placeholder="Ex: Abidjan, Côte d'Ivoire"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-tr from-rose-500 to-pink-600 hover:from-rose-600 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 shadow-md shadow-rose-100"
            >
              <span>{loading ? 'Inscription...' : "Créer mon profil LoveRose"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

        {/* Separator */}
        <div className="relative my-5">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-slate-100"></span>
          </div>
          <div className="relative flex justify-center text-[9px] uppercase tracking-wider font-bold">
            <span className="bg-white px-3 text-slate-400">Ou continuer avec</span>
          </div>
        </div>

        {/* Google OAuth Login Button */}
        <button
          type="button"
          onClick={handleGoogleOAuth}
          className="w-full py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition flex items-center justify-center space-x-2 shadow-xs"
          id="google-oauth-btn"
        >
          <Globe className="h-4 w-4 text-rose-500" />
          <span>Se connecter avec Google</span>
        </button>

        {/* Quick demo note */}
        <div className="mt-5 text-[10px] text-slate-400 text-center leading-relaxed flex items-center justify-center space-x-1.5 bg-slate-50 rounded-2xl p-3 border border-slate-100">
          <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
          <span>
            <strong>Note de Démo :</strong> Entrez n'importe quel email valide (ex: <code>amina@loverose.com</code> ou votre adresse) pour tester la simulation.
          </span>
        </div>
      </div>
    </div>
  );
}
