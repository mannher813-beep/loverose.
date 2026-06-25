import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, 
  User, 
  Briefcase, 
  MapPin, 
  Sparkles, 
  Camera, 
  ShieldCheck, 
  BookOpen, 
  LogOut, 
  Wallet,
  ArrowUpRight,
  Clock,
  Coins,
  FileCheck
} from 'lucide-react';
import { Profile, RelationshipIntent, CreditTransaction, VerificationRequest } from '../types';
import { dbService } from '../services/db';

interface ScreenProfileProps {
  currentUser: Profile;
  onProfileUpdated: (updated: Profile) => void;
  onSignOut: () => void;
  userCredits: number;
  openPremiumModal: () => void;
}

const ALL_INTENTS: RelationshipIntent[] = [
  "Relation amoureuse",
  "Amitié",
  "Business / networking",
  "Rencontre d'un soir",
  "Relation libertine"
];

// Presets for quick avatar simulation
const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400', // Women stylish
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400', // Women smiling
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=400', // Women photog
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400', // Men classic
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400', // Men rumba
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=400'  // Men active
];

export default function ScreenProfile({
  currentUser,
  onProfileUpdated,
  onSignOut,
  userCredits,
  openPremiumModal
}: ScreenProfileProps) {
  const [bio, setBio] = useState(currentUser.bio || '');
  const [occupation, setOccupation] = useState(currentUser.occupation || '');
  const [location, setLocation] = useState(currentUser.location || '');
  const [age, setAge] = useState(currentUser.age || 25);
  const [selectedIntents, setSelectedIntents] = useState<RelationshipIntent[]>(currentUser.relationship_intents || []);
  const [avatarUrl, setAvatarUrl] = useState(currentUser.avatar_url || '');
  const [customAvatarInput, setCustomAvatarInput] = useState('');
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Verification request fields
  const [idDocUrl, setIdDocUrl] = useState('');
  const [verificationReq, setVerificationReq] = useState<VerificationRequest | null>(null);
  const [sendingVerification, setSendingVerification] = useState(false);

  // Credit Transaction states
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [showTransactions, setShowTransactions] = useState(false);

  useEffect(() => {
    fetchVerificationStatus();
    fetchTransactions();
  }, [currentUser.uid]);

  const fetchVerificationStatus = async () => {
    try {
      const req = await dbService.getVerificationRequest(currentUser.uid);
      setVerificationReq(req);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTransactions = async () => {
    try {
      const list = await dbService.getCreditTransactions(currentUser.uid);
      setTransactions(list);
    } catch (err) {
      console.error(err);
    }
  };

  const handleIntentToggle = (intent: RelationshipIntent) => {
    setSelectedIntents(prev => {
      if (prev.includes(intent)) {
        // Prevent clearing all intents (must have at least one)
        if (prev.length === 1) return prev;
        return prev.filter(i => i !== intent);
      } else {
        return [...prev, intent];
      }
    });
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await dbService.updateProfile(currentUser.uid, {
        bio,
        occupation,
        location,
        age: Number(age),
        relationship_intents: selectedIntents,
        avatar_url: avatarUrl
      });
      onProfileUpdated(updated);
      setIsEditing(false);
    } catch (err) {
      console.error(err);
      alert("Une erreur est survenue lors de l'enregistrement.");
    } finally {
      setSaving(false);
    }
  };

  const handleApplyPresetAvatar = (url: string) => {
    setAvatarUrl(url);
    setShowAvatarPicker(false);
  };

  const handleApplyCustomAvatar = () => {
    if (customAvatarInput.trim()) {
      setAvatarUrl(customAvatarInput.trim());
      setCustomAvatarInput('');
      setShowAvatarPicker(false);
    }
  };

  const handleSendVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idDocUrl.trim()) return;

    setSendingVerification(true);
    try {
      const req = await dbService.requestVerification(currentUser.uid, [idDocUrl.trim()]);
      setVerificationReq(req);
      setIdDocUrl('');
      alert("Votre demande de vérification a bien été soumise ! En mode simulation, l'approbation automatique aura lieu sous 15 secondes. Surveillez vos notifications ! 🌹✅");
    } catch (err) {
      console.error(err);
    } finally {
      setSendingVerification(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 pb-20 overflow-y-auto no-scrollbar" id="profile-container">
      {/* Upper Hero background card */}
      <div className="bg-white border-b border-slate-100 pb-6 relative shadow-xs">
        <div className="h-32 bg-gradient-to-tr from-rose-500/20 to-pink-500/20 relative"></div>
        
        <div className="px-6 -mt-12 flex flex-col items-center">
          {/* Avatar frame */}
          <div className="relative">
            <div className="h-24 w-24 rounded-full overflow-hidden border-4 border-white bg-slate-100 shadow-lg relative">
              <img src={currentUser.avatar_url} alt={currentUser.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
            </div>
            
            <button
              onClick={() => setShowAvatarPicker(true)}
              className="absolute bottom-0 right-0 h-8 w-8 bg-rose-500 hover:bg-rose-600 text-white rounded-full flex items-center justify-center shadow-md transition"
              id="avatar-picker-btn"
            >
              <Camera className="h-4 w-4" />
            </button>
          </div>

          <div className="text-center mt-3">
            <div className="flex items-center justify-center space-x-1.5">
              <h1 className="font-display text-xl font-bold text-slate-800">{currentUser.name}, {currentUser.age}</h1>
              {currentUser.verified && (
                <CheckCircle className="h-5 w-5 text-sky-500 fill-sky-100" title="Profil vérifié" />
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">{currentUser.occupation || 'Abonné(e) LoveRose'}</p>
            <p className="text-[10px] text-slate-400 mt-1 flex items-center justify-center space-x-1">
              <MapPin className="h-3 w-3 text-rose-500" />
              <span>{currentUser.location}</span>
            </p>
          </div>

          {/* Quick wallet card */}
          <div className="w-full mt-5 bg-gradient-to-tr from-rose-500 to-pink-600 rounded-2xl p-4 text-white flex items-center justify-between shadow-md shadow-rose-200">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 bg-white/20 rounded-full flex items-center justify-center">
                <Coins className="h-5 w-5 text-yellow-300" />
              </div>
              <div>
                <span className="text-[10px] text-rose-100 uppercase tracking-wider font-semibold">Crédits LoveRose</span>
                <h3 className="font-display font-black text-xl">{userCredits} balance</h3>
              </div>
            </div>

            <button
              onClick={openPremiumModal}
              className="px-3.5 py-1.5 bg-white text-rose-600 text-xs font-bold rounded-lg hover:bg-rose-50 transition shadow-xs"
            >
              Recharger
            </button>
          </div>
        </div>
      </div>

      {/* Profile Sections Stage */}
      <div className="p-4 max-w-md mx-auto w-full space-y-4">
        
        {/* EDIT PROFILE VIEW */}
        {isEditing ? (
          <form onSubmit={handleSaveProfile} className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-4 animate-fade-in" id="edit-profile-form">
            <h3 className="font-display font-bold text-sm text-slate-800 flex items-center space-x-1.5 border-b border-slate-50 pb-2">
              <Sparkles className="h-4 w-4 text-rose-500" />
              <span>Modifier mes informations</span>
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Votre Bio :</label>
                <textarea
                  className="w-full border border-slate-200 rounded-xl p-3 text-xs focus:ring-rose-500 focus:border-rose-500"
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Décrivez votre univers, vos goûts, votre humeur..."
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Âge :</label>
                  <input
                    type="number"
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:ring-rose-500 focus:border-rose-500"
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    min={18}
                    max={100}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Métier :</label>
                  <input
                    type="text"
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:ring-rose-500 focus:border-rose-500"
                    value={occupation}
                    onChange={(e) => setOccupation(e.target.value)}
                    placeholder="Ex: Styliste, Ingénieur..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Localisation :</label>
                <input
                  type="text"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:ring-rose-500 focus:border-rose-500"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Ex: Abidjan, Dakar, Paris..."
                />
              </div>

              {/* REQUIRED INTENTS */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Types de rencontres recherchées <strong className="text-rose-500">*</strong> :
                </label>
                <p className="text-[10px] text-slate-400 mb-2 leading-relaxed">
                  Sélectionnez les intentions qui s'affichent sur votre carte. Elles alimentent l'algorithme de compatibilité.
                </p>
                <div className="flex flex-col space-y-2">
                  {ALL_INTENTS.map(intent => {
                    const isChecked = selectedIntents.includes(intent);
                    return (
                      <label 
                        key={intent} 
                        onClick={() => handleIntentToggle(intent)}
                        className={`flex items-center space-x-3 p-2.5 rounded-xl border text-xs cursor-pointer transition ${
                          isChecked 
                            ? 'bg-rose-50 border-rose-300 text-rose-700 font-semibold shadow-xs' 
                            : 'bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          readOnly
                          className="h-4 w-4 rounded-md border-slate-300 text-rose-500 focus:ring-rose-500 hidden"
                        />
                        <span className="h-4 w-4 rounded-full border border-slate-300 flex items-center justify-center text-[10px]">
                          {isChecked && '✓'}
                        </span>
                        <span>{intent}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="flex-1 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-200 transition"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={saving || selectedIntents.length === 0}
                className="flex-1 py-2 bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition"
              >
                {saving ? "Enregistrement..." : "Enregistrer"}
              </button>
            </div>
          </form>
        ) : (
          /* READ PROFILE VIEW */
          <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-50 pb-2">
              <h3 className="font-display font-bold text-sm text-slate-800 flex items-center space-x-1.5">
                <BookOpen className="h-4 w-4 text-rose-500" />
                <span>Ma Biographie & Intentions</span>
              </h3>
              <button
                onClick={() => {
                  setBio(currentUser.bio || '');
                  setOccupation(currentUser.occupation || '');
                  setLocation(currentUser.location || '');
                  setAge(currentUser.age || 25);
                  setSelectedIntents(currentUser.relationship_intents || []);
                  setIsEditing(true);
                }}
                className="text-xs font-bold text-rose-500 hover:text-rose-600"
              >
                Modifier
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed italic">
              "{currentUser.bio || "Aucune biographie rédigée. Cliquez sur Modifier pour vous raconter !"}"
            </p>

            <div className="pt-2">
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Intentions affichées :</span>
              <div className="flex flex-wrap gap-1.5">
                {currentUser.relationship_intents?.map(intent => (
                  <span key={intent} className="bg-rose-50 border border-rose-100 text-rose-600 text-[10px] font-semibold px-2.5 py-1 rounded-full">
                    {intent}
                  </span>
                )) || <span className="text-xs text-slate-400">Aucune intention sélectionnée</span>}
              </div>
            </div>
          </div>
        )}

        {/* PROFILE VERIFICATION PANEL */}
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-4">
          <h3 className="font-display font-bold text-sm text-slate-800 flex items-center space-x-1.5 border-b border-slate-50 pb-2">
            <ShieldCheck className="h-4.5 w-4.5 text-sky-500" />
            <span>Badge de Confiance Vérifié</span>
          </h3>

          {currentUser.verified ? (
            <div className="bg-sky-50 border border-sky-100 rounded-2xl p-4 flex items-center space-x-3 text-sky-800">
              <CheckCircle className="h-8 w-8 text-sky-500 fill-white shrink-0" />
              <div>
                <h4 className="text-xs font-bold font-display">Profil 100% Certifié !</h4>
                <p className="text-[10px] text-sky-600 leading-relaxed mt-0.5">
                  Votre identité a été approuvée par nos services de modération. Votre badge bleu de confiance est actif.
                </p>
              </div>
            </div>
          ) : verificationReq ? (
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center space-x-3 text-slate-700">
              <Clock className="h-8 w-8 text-slate-400 animate-pulse shrink-0" />
              <div>
                <h4 className="text-xs font-bold font-display">Demande en cours d'examen</h4>
                <p className="text-[10px] text-slate-400 leading-relaxed mt-0.5">
                  Vos justificatifs ont été transmis à notre service de sécurité. Votre badge bleu sera activé sous peu.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSendVerification} className="space-y-3">
              <p className="text-[10px] text-slate-500 leading-relaxed">
                Affichez un badge bleu sur votre profil pour multiplier vos matchs par 3 ! Envoyez une photo de votre pièce d'identité ou un selfie clair pour vérification.
              </p>

              <div className="flex items-center space-x-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                <FileCheck className="h-4.5 w-4.5 text-slate-400" />
                <input
                  type="url"
                  placeholder="URL de votre pièce d'identité ou selfie..."
                  className="bg-transparent border-0 flex-1 text-xs focus:outline-hidden text-slate-600"
                  value={idDocUrl}
                  onChange={(e) => setIdDocUrl(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={sendingVerification || !idDocUrl.trim()}
                className="w-full py-2 bg-sky-500 hover:bg-sky-600 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1 shadow-sm"
              >
                <span>Soumettre ma demande de badge</span>
              </button>
            </form>
          )}
        </div>

        {/* CREDIT TRANSACTION AUDIT HISTORY */}
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-3">
          <button
            onClick={() => {
              fetchTransactions();
              setShowTransactions(!showTransactions);
            }}
            className="w-full flex items-center justify-between font-display font-bold text-sm text-slate-800 border-b border-slate-50 pb-2 focus:outline-hidden"
          >
            <span className="flex items-center space-x-1.5">
              <Wallet className="h-4.5 w-4.5 text-rose-500" />
              <span>Historique des Transactions</span>
            </span>
            <span className="text-xs text-rose-500">{showTransactions ? 'Masquer' : 'Voir'}</span>
          </button>

          {showTransactions && (
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1 no-scrollbar animate-fade-in" id="transactions-ledger">
              {transactions.length === 0 ? (
                <p className="text-[10px] text-slate-400 text-center py-4">Aucune transaction enregistrée.</p>
              ) : (
                transactions.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl text-xs">
                    <div>
                      <h4 className="font-semibold text-slate-700 text-[11px]">{tx.description}</h4>
                      <span className="text-[9px] text-slate-400">
                        {new Date(tx.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <span className={`font-mono font-bold text-xs ${tx.amount > 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                      {tx.amount > 0 ? `+${tx.amount}` : tx.amount}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* DESTRUCTIVE / ACCOUNT ACTIONS */}
        <div className="pt-4 flex flex-col space-y-2">
          <button
            onClick={onSignOut}
            className="w-full py-3 bg-white hover:bg-rose-50 text-rose-600 rounded-2xl text-xs font-bold transition flex items-center justify-center space-x-2 border border-rose-100"
            id="signout-btn"
          >
            <LogOut className="h-4 w-4" />
            <span>Me Déconnecter de LoveRose</span>
          </button>
        </div>
      </div>

      {/* Preset avatar selection drawer modal */}
      {showAvatarPicker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-xl border border-slate-100 animate-fade-in" id="avatar-picker-dialog">
            <h3 className="font-display text-lg font-bold text-slate-800 mb-2">Choisir une Photo de Profil</h3>
            <p className="text-xs text-slate-500 mb-4">
              Sélectionnez l'une de nos photos de profil recommandées ou collez un lien personnalisé ci-dessous.
            </p>

            {/* Presets Grid */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              {AVATAR_PRESETS.map((url, idx) => (
                <div 
                  key={idx}
                  onClick={() => handleApplyPresetAvatar(url)}
                  className="aspect-square rounded-xl overflow-hidden border border-slate-100 hover:border-rose-500 cursor-pointer transition shadow-xs"
                >
                  <img src={url} alt={`Preset ${idx}`} className="h-full w-full object-cover" />
                </div>
              ))}
            </div>

            {/* Custom URL Input */}
            <div className="border-t border-slate-50 pt-3 space-y-2">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">URL Personnalisée :</label>
              <div className="flex space-x-2">
                <input
                  type="url"
                  placeholder="Collez l'adresse d'une image..."
                  className="flex-1 border border-slate-200 rounded-xl px-3 py-1.5 text-xs focus:ring-rose-500 focus:border-rose-500"
                  value={customAvatarInput}
                  onChange={(e) => setCustomAvatarInput(e.target.value)}
                />
                <button
                  type="button"
                  onClick={handleApplyCustomAvatar}
                  disabled={!customAvatarInput.trim()}
                  className="px-3 bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition"
                >
                  Appliquer
                </button>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAvatarPicker(false)}
                className="w-full py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-200 transition"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
