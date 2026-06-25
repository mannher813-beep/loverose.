import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  X, 
  Sparkles, 
  SlidersHorizontal, 
  CheckCircle, 
  Info, 
  Flag,
  ArrowRight,
  RefreshCw,
  LayoutGrid,
  CreditCard
} from 'lucide-react';
import { Profile, RelationshipIntent } from '../types';
import { dbService } from '../services/db';

interface ScreenSwipeProps {
  currentUser: Profile;
  onMatchCreated: (matchId: string, partner: Profile) => void;
}

const ALL_INTENTS: RelationshipIntent[] = [
  "Relation amoureuse",
  "Amitié",
  "Business / networking",
  "Rencontre d'un soir",
  "Relation libertine"
];

export default function ScreenSwipe({ currentUser, onMatchCreated }: ScreenSwipeProps) {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [filteredProfiles, setFilteredProfiles] = useState<Profile[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIntentFilter, setSelectedIntentFilter] = useState<RelationshipIntent | 'Tous'>('Tous');
  const [genderFilter, setGenderFilter] = useState<'Tous' | 'Homme' | 'Femme'>('Tous');
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportingProfile, setReportingProfile] = useState<Profile | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [viewMode, setViewMode] = useState<'swipe' | 'grid'>('swipe');
  
  // Swipe animations tracking
  const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | null>(null);

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    setLoading(true);
    try {
      const all = await dbService.getProfiles(currentUser.uid);
      setProfiles(all);
      filterList(all, selectedIntentFilter, genderFilter);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filterList = (
    list: Profile[], 
    intent: RelationshipIntent | 'Tous', 
    gender: 'Tous' | 'Homme' | 'Femme'
  ) => {
    let result = [...list];

    // Filter by gender
    if (gender !== 'Tous') {
      result = result.filter(p => p.gender === gender);
    }

    // Filter by Intentions
    if (intent !== 'Tous') {
      result = result.filter(p => p.relationship_intents.includes(intent as RelationshipIntent));
    }

    // Sort by compatibility score first!
    result.sort((a, b) => calculateCompatibility(b) - calculateCompatibility(a));

    setFilteredProfiles(result);
    setCurrentIndex(0);
  };

  const handleIntentFilterChange = (intent: RelationshipIntent | 'Tous') => {
    setSelectedIntentFilter(intent);
    filterList(profiles, intent, genderFilter);
  };

  const handleGenderFilterChange = (gender: 'Tous' | 'Homme' | 'Femme') => {
    setGenderFilter(gender);
    filterList(profiles, selectedIntentFilter, gender);
  };

  // Compatibility Algorithm (calculates mutual intents compatibility %)
  const calculateCompatibility = (profile: Profile): number => {
    const userIntents = currentUser.relationship_intents || [];
    const targetIntents = profile.relationship_intents || [];

    const mutual = userIntents.filter(x => targetIntents.includes(x));
    
    // Base score from mutual goals
    let score = 50; // starts at 50% basic alignment
    
    if (mutual.length > 0) {
      score += mutual.length * 15;
    }

    // complementary compatibility logic
    // ex: both want serious relationships or business
    if (mutual.includes("Relation amoureuse")) score += 10;
    if (mutual.includes("Business / networking")) score += 10;

    return Math.min(score, 100);
  };

  const handleLike = async (targetProfile: Profile) => {
    setSwipeDirection('right');
    setTimeout(async () => {
      try {
        const result = await dbService.addLike(currentUser.uid, targetProfile.uid);
        if (result.matched && result.matchId) {
          onMatchCreated(result.matchId, targetProfile);
        }
      } catch (err) {
        console.error(err);
      }
      setSwipeDirection(null);
      setCurrentIndex(prev => prev + 1);
    }, 300);
  };

  const handleDislike = () => {
    setSwipeDirection('left');
    setTimeout(() => {
      setSwipeDirection(null);
      setCurrentIndex(prev => prev + 1);
    }, 300);
  };

  const openReportModal = (profile: Profile, e: React.MouseEvent) => {
    e.stopPropagation();
    setReportingProfile(profile);
    setShowReportModal(true);
  };

  const submitReport = async () => {
    if (!reportingProfile || !reportReason) return;
    try {
      await dbService.reportUser(currentUser.uid, reportingProfile.uid, reportReason);
      alert(`Merci, le profil de ${reportingProfile.name} a été signalé avec succès pour : "${reportReason}". Nos administrateurs vont l'analyser sous 24h.`);
    } catch (err) {
      console.error(err);
    } finally {
      setShowReportModal(false);
      setReportReason('');
      setReportingProfile(null);
    }
  };

  const activeProfile = filteredProfiles[currentIndex];

  return (
    <div className="flex flex-col h-full bg-slate-50 pb-20" id="swipe-container">
      {/* Search Filter Header Bar */}
      <div className="bg-white border-b border-slate-100 px-4 py-2 flex items-center justify-between shadow-sm">
        <div className="flex items-center space-x-1">
          <Sparkles className="h-4 w-4 text-rose-500" />
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Algorithme LoveRose</span>
        </div>
        
        <div className="flex items-center space-x-2">
          {/* View Toggler */}
          <div className="flex bg-slate-100 rounded-lg p-0.5">
            <button
              onClick={() => setViewMode('swipe')}
              className={`p-1.5 rounded-md transition ${viewMode === 'swipe' ? 'bg-white text-rose-500 shadow-xs' : 'text-slate-400'}`}
              title="Mode swipe"
            >
              <Heart className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition ${viewMode === 'grid' ? 'bg-white text-rose-500 shadow-xs' : 'text-slate-400'}`}
              title="Mode grille"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>

          {/* Sliders filter button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-full text-xs font-semibold transition ${
              showFilters || selectedIntentFilter !== 'Tous' || genderFilter !== 'Tous'
                ? 'bg-rose-50 text-rose-600 ring-1 ring-rose-300'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filtres</span>
          </button>
        </div>
      </div>

      {/* Expandable filters panel */}
      {showFilters && (
        <div className="bg-white border-b border-slate-100 px-4 py-3 space-y-3 shadow-inner" id="filters-panel">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Type de rencontre recherché :</label>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => handleIntentFilterChange('Tous')}
                className={`px-2.5 py-1 rounded-full text-xs transition ${
                  selectedIntentFilter === 'Tous'
                    ? 'bg-rose-500 text-white font-medium'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                Tous
              </button>
              {ALL_INTENTS.map(intent => (
                <button
                  key={intent}
                  onClick={() => handleIntentFilterChange(intent)}
                  className={`px-2.5 py-1 rounded-full text-xs transition ${
                    selectedIntentFilter === intent
                      ? 'bg-rose-500 text-white font-medium'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {intent}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Genre :</label>
            <div className="flex gap-2">
              {(['Tous', 'Homme', 'Femme'] as const).map(g => (
                <button
                  key={g}
                  onClick={() => handleGenderFilterChange(g)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                    genderFilter === g
                      ? 'bg-rose-100 text-rose-700 font-semibold border border-rose-200'
                      : 'bg-slate-50 text-slate-600 border border-transparent hover:bg-slate-100'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main stage */}
      <div className="flex-1 flex flex-col justify-center items-center px-4 py-4 max-w-md mx-auto w-full">
        {loading ? (
          <div className="flex flex-col items-center justify-center space-y-3 py-12">
            <RefreshCw className="h-8 w-8 text-rose-500 animate-spin" />
            <p className="text-sm font-medium text-slate-500">Recherche de profils compatibles...</p>
          </div>
        ) : filteredProfiles.length === 0 || currentIndex >= filteredProfiles.length ? (
          /* Empty State */
          <div className="text-center py-12 bg-white rounded-3xl border border-slate-100 shadow-md p-8 max-w-sm">
            <div className="h-16 w-16 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="h-8 w-8 text-rose-300" />
            </div>
            <h3 className="font-display text-lg font-bold text-slate-800">Fin de la sélection !</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Vous avez vu tous les profils disponibles pour vos filtres actuels. Changez de critères pour découvrir d'autres membres.
            </p>
            <button
              onClick={() => {
                setSelectedIntentFilter('Tous');
                setGenderFilter('Tous');
                filterList(profiles, 'Tous', 'Tous');
              }}
              className="mt-5 inline-flex items-center space-x-1 px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white font-semibold rounded-full text-xs tracking-wide shadow-sm transition"
            >
              <span>Réinitialiser les filtres</span>
            </button>
          </div>
        ) : viewMode === 'swipe' ? (
          /* SWIPE VIEW MODE */
          <div className="w-full relative flex-1 flex flex-col justify-center">
            {/* Compatibility Badge Overlay */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full border border-rose-100 shadow-sm flex items-center space-x-1.5">
              <Sparkles className="h-3.5 w-3.5 text-rose-500 animate-pulse" />
              <span className="font-display font-extrabold text-xs text-slate-800">
                {calculateCompatibility(activeProfile)}% Compatibilité d'intentions
              </span>
            </div>

            {/* Profile Swipe Card Container */}
            <div 
              className={`w-full aspect-[4/5] bg-white rounded-3xl shadow-xl overflow-hidden relative border border-slate-100 transition-all duration-300 ${
                swipeDirection === 'left' ? '-translate-x-full rotate-[-12deg] opacity-0' :
                swipeDirection === 'right' ? 'translate-x-full rotate-[12deg] opacity-0' : 'translate-x-0 rotate-0'
              }`}
            >
              {/* Profile Image */}
              <div className="w-full h-3/5 bg-slate-100 relative">
                <img 
                  src={activeProfile.avatar_url} 
                  alt={activeProfile.name} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                
                {/* Visual swipe direction overlay stamps */}
                {swipeDirection === 'right' && (
                  <div className="absolute inset-0 bg-emerald-500/30 flex items-center justify-center font-display text-4xl font-extrabold text-white uppercase tracking-wider backdrop-blur-xs">
                    LIKE
                  </div>
                )}
                {swipeDirection === 'left' && (
                  <div className="absolute inset-0 bg-rose-500/30 flex items-center justify-center font-display text-4xl font-extrabold text-white uppercase tracking-wider backdrop-blur-xs">
                    PASS
                  </div>
                )}

                {/* Location overlay */}
                <div className="absolute bottom-3 left-3 bg-slate-900/60 backdrop-blur-xs px-2.5 py-1 rounded-full text-[10px] font-semibold text-white">
                  📍 {activeProfile.location}
                </div>

                {/* Report button */}
                <button
                  onClick={(e) => openReportModal(activeProfile, e)}
                  className="absolute top-3 right-3 bg-white/60 hover:bg-white text-slate-700 h-8 w-8 rounded-full flex items-center justify-center transition backdrop-blur-xs"
                  title="Signaler cet utilisateur"
                >
                  <Flag className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Card Details */}
              <div className="p-5 flex-1 flex flex-col justify-between h-2/5 overflow-y-auto no-scrollbar">
                <div>
                  <div className="flex items-center space-x-1.5">
                    <h2 className="font-display text-xl font-bold text-slate-800">{activeProfile.name}, {activeProfile.age}</h2>
                    {activeProfile.verified && (
                      <CheckCircle className="h-5 w-5 text-sky-500 fill-sky-100" title="Profil Vérifié" />
                    )}
                  </div>
                  {activeProfile.occupation && (
                    <p className="text-xs font-medium text-slate-500">{activeProfile.occupation}</p>
                  )}
                  
                  <p className="text-xs text-slate-600 mt-2.5 leading-relaxed italic border-l-2 border-rose-200 pl-2">
                    "{activeProfile.bio}"
                  </p>
                </div>

                {/* relationship intents pills */}
                <div className="mt-4">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Recherche active :</span>
                  <div className="flex flex-wrap gap-1">
                    {activeProfile.relationship_intents.map(intent => {
                      const userHasIt = currentUser.relationship_intents?.includes(intent);
                      return (
                        <span 
                          key={intent} 
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                            userHasIt 
                              ? 'bg-rose-50 text-rose-600 border border-rose-200' 
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {intent} {userHasIt && '✨'}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Action buttons bar */}
            <div className="flex justify-center items-center space-x-6 mt-6">
              {/* Pass button */}
              <button 
                onClick={handleDislike}
                className="h-14 w-14 bg-white rounded-full flex items-center justify-center text-slate-400 border border-slate-100 shadow-md hover:text-rose-500 active:scale-95 transition"
                id="swipe-dislike-btn"
              >
                <X className="h-6 w-6" />
              </button>

              {/* Premium indicator trigger */}
              <div className="flex flex-col items-center">
                <span className="text-[9px] font-semibold text-slate-400 tracking-wider uppercase mb-1">Score</span>
                <div className="h-10 w-10 bg-rose-50 text-rose-600 font-black rounded-full flex items-center justify-center text-xs border border-rose-200">
                  {calculateCompatibility(activeProfile)}%
                </div>
              </div>

              {/* Like button */}
              <button 
                onClick={() => handleLike(activeProfile)}
                className="h-14 w-14 bg-gradient-to-tr from-rose-500 to-pink-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-rose-200 hover:from-rose-600 active:scale-95 transition"
                id="swipe-like-btn"
              >
                <Heart className="h-6 w-6 fill-white" />
              </button>
            </div>
          </div>
        ) : (
          /* GRID VIEW MODE (QUICK BROWSING) */
          <div className="w-full flex-1">
            <div className="grid grid-cols-2 gap-3 w-full" id="grid-list">
              {filteredProfiles.slice(currentIndex).map(profile => (
                <div 
                  key={profile.uid}
                  onClick={() => {
                    const idx = filteredProfiles.findIndex(p => p.uid === profile.uid);
                    setCurrentIndex(idx);
                    setViewMode('swipe');
                  }}
                  className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-xs hover:shadow-md cursor-pointer transition flex flex-col h-64"
                >
                  <div className="h-40 bg-slate-100 relative">
                    <img src={profile.avatar_url} alt={profile.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    
                    {/* Verified stamp */}
                    {profile.verified && (
                      <div className="absolute top-2 right-2 bg-white rounded-full p-0.5 shadow-sm">
                        <CheckCircle className="h-4 w-4 text-sky-500 fill-sky-100" />
                      </div>
                    )}

                    {/* Compatibility score overlay */}
                    <div className="absolute bottom-2 left-2 bg-rose-500/90 text-white font-extrabold text-[9px] px-2 py-0.5 rounded-full">
                      {calculateCompatibility(profile)}% aligné
                    </div>
                  </div>

                  <div className="p-3 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-display font-bold text-xs text-slate-800 line-clamp-1">{profile.name}, {profile.age}</h4>
                      <p className="text-[10px] text-slate-400 line-clamp-1">📍 {profile.location}</p>
                    </div>

                    <div className="flex gap-1 overflow-hidden mt-1">
                      {profile.relationship_intents.slice(0, 1).map(intent => (
                        <span key={intent} className="bg-slate-100 text-slate-600 text-[8px] font-semibold px-2 py-0.5 rounded-full line-clamp-1">
                          {intent}
                        </span>
                      ))}
                      {profile.relationship_intents.length > 1 && (
                        <span className="bg-rose-50 text-rose-500 text-[8px] font-bold px-1.5 py-0.5 rounded-full">
                          +{profile.relationship_intents.length - 1}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Report Modal */}
      {showReportModal && reportingProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-xl border border-slate-100 animate-fade-in">
            <h3 className="font-display text-lg font-bold text-slate-800 mb-2">Signaler {reportingProfile.name}</h3>
            <p className="text-xs text-slate-500 mb-4">
              Aidez-nous à garder LoveRose sûr et respectueux. Pourquoi souhaitez-vous signaler ce profil ?
            </p>

            <textarea
              className="w-full border border-slate-200 rounded-xl p-3 text-xs focus:ring-rose-500 focus:border-rose-500 mb-4"
              rows={4}
              placeholder="Ex : Faux profil, comportement déplacé, harcèlement, contenu inapproprié..."
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
            />

            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowReportModal(false);
                  setReportReason('');
                  setReportingProfile(null);
                }}
                className="flex-1 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              >
                Annuler
              </button>
              <button
                onClick={submitReport}
                disabled={!reportReason}
                className="flex-1 py-2 rounded-xl text-xs font-semibold bg-rose-500 hover:bg-rose-600 text-white disabled:opacity-50 transition"
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
