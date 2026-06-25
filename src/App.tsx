import { useState, useEffect } from 'react';
import { 
  Heart, 
  Sparkles, 
  MessageSquare, 
  X, 
  Coins, 
  ShieldCheck, 
  AlertCircle 
} from 'lucide-react';
import { Profile } from './types';
import { dbService, isRealSupabase } from './services/db';

// Modular UI Screens
import Navbar from './components/Navbar';
import ScreenSwipe from './components/ScreenSwipe';
import ScreenChat from './components/ScreenChat';
import ScreenFeed from './components/ScreenFeed';
import ScreenProfile from './components/ScreenProfile';
import ScreenAuth from './components/ScreenAuth';
import PremiumModal from './components/PremiumModal';
import NotificationsModal from './components/NotificationsModal';

export default function App() {
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [currentScreen, setScreen] = useState<'swipe' | 'feed' | 'chats' | 'profile'>('swipe');
  
  // Header state synchronization counters
  const [userCredits, setUserCredits] = useState<number>(0);
  const [notificationCount, setNotificationCount] = useState<number>(0);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState<number>(0);

  // Modal displays
  const [showPremium, setShowPremium] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Celebratory match popup trigger
  const [activeMatch, setActiveMatch] = useState<{ matchId: string; partner: Profile } | null>(null);
  
  // Navigation pointer for direct chat routing
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);

  // Money Fusion payment feedback
  const [paymentSuccessMessage, setPaymentSuccessMessage] = useState<string | null>(null);

  // Core authorization lookup
  useEffect(() => {
    checkSession();
  }, []);

  // Check for Money Fusion callback redirects on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('payment') === 'success') {
      const cleanUrl = window.location.origin + window.location.pathname;
      window.history.replaceState({}, document.title, cleanUrl);
      
      if (currentUser) {
        handlePaymentSuccessRedirect();
      }
    }
  }, [currentUser]);

  const handlePaymentSuccessRedirect = async () => {
    if (!currentUser) return;
    try {
      const creditsAdded = 50; 
      await dbService.addCredits(
        currentUser.uid,
        creditsAdded,
        "Rechargement Money Fusion (Succès)",
        2500
      );
      
      // Sync states
      syncUserData();
      
      setPaymentSuccessMessage(`Paiement validé via Money Fusion ! +50 Crédits ajoutés à votre compte. 🌹💳`);
    } catch (err) {
      console.error("Failed to add callback credits", err);
    }
  };

  // Realtime counters updates for the active user
  useEffect(() => {
    if (!currentUser) return;

    syncUserData();

    // Subscribe to notifications updates to refresh badges
    const unsubNotifs = dbService.subscribeRealtime(`notifications:${currentUser.uid}`, () => {
      syncUserData();
    });

    // Subscribe to match changes
    const unsubMatches = dbService.subscribeRealtime('matches', () => {
      syncUserData();
    });

    return () => {
      unsubNotifs();
      unsubMatches();
    };
  }, [currentUser?.uid]);

  const checkSession = async () => {
    try {
      const user = await dbService.getCurrentUser();
      if (user) {
        setCurrentUser(user);
      }
    } catch (err) {
      console.error("Session check failure", err);
    }
  };

  const syncUserData = async () => {
    if (!currentUser) return;
    try {
      // 1. Sync credits balance
      const balance = await dbService.getUserCredits(currentUser.uid);
      setUserCredits(balance);

      // 2. Sync unread notification counts
      const notifs = await dbService.getNotifications(currentUser.uid);
      const unreadNotifs = notifs.filter(n => !n.lu).length;
      setNotificationCount(unreadNotifs);

      // 3. Sync matches last message badges
      const matches = await dbService.getMatches(currentUser.uid);
      // Mock / calc total unread messages from matches
      // Simple preview: let's see how many matches have unread or are new
      const unreadMsgs = matches.filter(m => m.freeMessagesLeft < 3).length; // simple representational mock
      setUnreadMessagesCount(unreadMsgs > 0 ? 1 : 0);
    } catch (err) {
      console.error("Counter synchronization failure", err);
    }
  };

  const handleAuthSuccess = (user: Profile) => {
    setCurrentUser(user);
    setScreen('swipe');
  };

  const handleSignOut = async () => {
    await dbService.signOut();
    setCurrentUser(null);
  };

  const handleMatchCreated = (matchId: string, partner: Profile) => {
    // Open celebratory match overlay pop-up!
    setActiveMatch({ matchId, partner });
  };

  const handleGoToMatchChat = () => {
    if (!activeMatch) return;
    
    // Rout directly to chats screen, targeting this matchId
    setSelectedMatchId(activeMatch.matchId);
    setScreen('chats');
    setActiveMatch(null); // close overlay
  };

  if (!currentUser) {
    return <ScreenAuth onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans relative antialiased max-w-md mx-auto shadow-2xl border-x border-slate-100" id="loverose-applet">
      
      {/* Floating Supabase simulation notice */}
      {!isRealSupabase && (
        <div className="bg-gradient-to-r from-amber-500 to-orange-600 text-white text-[10px] py-1 px-4 text-center font-semibold tracking-wide flex items-center justify-center space-x-1.5 shadow-sm z-40">
          <AlertCircle className="h-3.5 w-3.5" />
          <span>Mode Démo Actif (Données locales). Connectez votre Supabase pour passer en prod !</span>
        </div>
      )}

      {/* Real-time Payment Success Banner */}
      {paymentSuccessMessage && (
        <div className="bg-emerald-500 text-white text-[11px] py-2.5 px-4 text-center font-medium tracking-wide flex items-center justify-between shadow-md z-40 animate-fade-in">
          <div className="flex items-center space-x-2 flex-1 justify-center">
            <Sparkles className="h-4 w-4 text-yellow-300 fill-yellow-200" />
            <span>{paymentSuccessMessage}</span>
          </div>
          <button 
            onClick={() => setPaymentSuccessMessage(null)}
            className="text-white hover:text-emerald-100 p-1 transition"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Global Application Header */}
      <Navbar 
        currentScreen={currentScreen} 
        setScreen={setScreen} 
        notificationCount={notificationCount}
        unreadMessagesCount={unreadMessagesCount}
        onOpenNotifications={() => setShowNotifications(true)}
        userCredits={userCredits}
        onOpenPremium={() => setShowPremium(true)}
        userName={currentUser.name}
        userAvatar={currentUser.avatar_url}
      />

      {/* Main Screen Router Body */}
      <main className="flex-1 overflow-hidden relative bg-slate-50">
        {currentScreen === 'swipe' && (
          <ScreenSwipe 
            currentUser={currentUser} 
            onMatchCreated={handleMatchCreated} 
          />
        )}

        {currentScreen === 'feed' && (
          <ScreenFeed 
            currentUser={currentUser} 
          />
        )}

        {currentScreen === 'chats' && (
          <ScreenChat 
            currentUser={currentUser} 
            userCredits={userCredits}
            onCreditsUpdated={(newBal) => setUserCredits(newBal)}
            openPremiumModal={() => setShowPremium(true)}
            selectedMatchIdFromOutside={selectedMatchId}
            onClearSelectedMatch={() => setSelectedMatchId(null)}
          />
        )}

        {currentScreen === 'profile' && (
          <ScreenProfile 
            currentUser={currentUser} 
            onProfileUpdated={(updated) => setCurrentUser(updated)}
            onSignOut={handleSignOut}
            userCredits={userCredits}
            openPremiumModal={() => setShowPremium(true)}
          />
        )}
      </main>

      {/* MODALS OVERLAYS */}

      {/* 1. Premium credits buying Modal */}
      {showPremium && (
        <PremiumModal 
          currentUser={currentUser}
          onClose={() => setShowPremium(false)}
          onCreditsPurchased={(added) => {
            setUserCredits(prev => prev + added);
            syncUserData();
          }}
        />
      )}

      {/* 2. Notifications sidebar Modal */}
      {showNotifications && (
        <NotificationsModal 
          currentUser={currentUser}
          onClose={() => setShowNotifications(false)}
          onNotificationRead={() => {
            syncUserData();
          }}
        />
      )}

      {/* 3. Celebration Match Pop-up Overlay */}
      {activeMatch && (
        <div className="fixed inset-0 z-50 bg-slate-900/90 flex flex-col justify-center items-center px-6 text-white text-center animate-fade-in" id="match-celebration">
          
          {/* Confetti simulation sparkles */}
          <div className="absolute top-1/4 animate-bounce">
            <Sparkles className="h-12 w-12 text-yellow-300 fill-yellow-100" />
          </div>

          <h2 className="font-display font-black text-4xl tracking-tight bg-gradient-to-r from-rose-400 to-pink-500 bg-clip-text text-transparent uppercase">
            C'est un Match ! 🌹
          </h2>
          
          <p className="text-sm text-rose-100 max-w-xs mt-2 font-medium">
            Vous et <strong className="text-white">{activeMatch.partner.name}</strong> vous vous plaisez mutuellement !
          </p>

          {/* Double portrait side-by-side with heart connector */}
          <div className="flex items-center space-x-6 my-10 relative">
            <div className="h-28 w-28 rounded-full overflow-hidden border-4 border-white shadow-xl relative animate-pulse">
              <img src={currentUser.avatar_url} alt={currentUser.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
            </div>

            <div className="absolute left-1/2 -translate-x-1/2 bg-rose-500 text-white h-12 w-12 rounded-full flex items-center justify-center border-4 border-slate-900 shadow-md z-10 scale-110">
              <Heart className="h-6 w-6 fill-white text-white animate-heart-pulse" />
            </div>

            <div className="h-28 w-28 rounded-full overflow-hidden border-4 border-white shadow-xl relative animate-pulse">
              <img src={activeMatch.partner.avatar_url} alt={activeMatch.partner.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
            </div>
          </div>

          <div className="flex flex-col space-y-3 w-full max-w-xs">
            <button
              onClick={handleGoToMatchChat}
              className="py-3.5 bg-gradient-to-tr from-rose-500 to-pink-600 hover:from-rose-600 text-white rounded-2xl text-xs font-bold transition tracking-wide flex items-center justify-center space-x-2 shadow-lg shadow-rose-900/40"
              id="celebrate-chat-btn"
            >
              <MessageSquare className="h-4 w-4 fill-white" />
              <span>Envoyer un message gratuit</span>
            </button>

            <button
              onClick={() => setActiveMatch(null)}
              className="py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-2xl text-xs font-bold transition tracking-wide"
              id="celebrate-continue-btn"
            >
              Continuer à chercher
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
