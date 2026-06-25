import { Heart, MessageSquare, Compass, User, Bell } from 'lucide-react';

interface NavbarProps {
  currentScreen: 'swipe' | 'feed' | 'chats' | 'profile';
  setScreen: (screen: 'swipe' | 'feed' | 'chats' | 'profile') => void;
  notificationCount: number;
  unreadMessagesCount: number;
  onOpenNotifications: () => void;
  userCredits: number;
  onOpenPremium: () => void;
  userName: string;
  userAvatar: string;
}

export default function Navbar({
  currentScreen,
  setScreen,
  notificationCount,
  unreadMessagesCount,
  onOpenNotifications,
  userCredits,
  onOpenPremium,
  userName,
  userAvatar
}: NavbarProps) {
  return (
    <>
      {/* Top Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-100 bg-white/95 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center space-x-2" id="header-logo">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-rose-500 to-pink-600 shadow-md shadow-rose-200">
            <span className="font-display text-xl font-black text-white">R</span>
          </div>
          <span className="font-display text-xl font-extrabold tracking-tight text-slate-800">
            Love<span className="text-rose-500">Rose</span>
          </span>
        </div>

        <div className="flex items-center space-x-3">
          {/* Credit Pill */}
          <button
            onClick={onOpenPremium}
            className="flex items-center space-x-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
            id="credit-pill-btn"
          >
            <span>🌹 {userCredits} crédits</span>
            <span className="flex h-2 w-2 rounded-full bg-rose-500 animate-pulse"></span>
          </button>

          {/* Notification Bell */}
          <button
            onClick={onOpenNotifications}
            className="relative flex h-9 w-9 items-center justify-center rounded-full bg-slate-50 text-slate-600 hover:bg-slate-100 transition"
            id="notif-bell-btn"
          >
            <Bell className="h-5 w-5" />
            {notificationCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-white">
                {notificationCount}
              </span>
            )}
          </button>

          {/* Quick Profile Thumb */}
          <button
            onClick={() => setScreen('profile')}
            className="h-8 w-8 overflow-hidden rounded-full border border-rose-200 shadow-sm"
          >
            <img src={userAvatar} alt={userName} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
          </button>
        </div>
      </header>

      {/* Bottom Tab Navigation Bar for Mobile */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-100 bg-white/95 py-2 px-6 backdrop-blur-md pb-safe" id="bottom-tabs">
        <div className="mx-auto flex max-w-lg items-center justify-between">
          {/* Swipe Tab */}
          <button
            onClick={() => setScreen('swipe')}
            className={`flex flex-col items-center space-y-1 py-1 transition ${
              currentScreen === 'swipe' ? 'text-rose-500 font-medium' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Heart className={`h-6 w-6 ${currentScreen === 'swipe' ? 'fill-rose-500' : ''}`} />
            <span className="text-[10px]">Découvrir</span>
          </button>

          {/* Feed Tab */}
          <button
            onClick={() => setScreen('feed')}
            className={`flex flex-col items-center space-y-1 py-1 transition ${
              currentScreen === 'feed' ? 'text-rose-500 font-medium' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Compass className="h-6 w-6" />
            <span className="text-[10px]">Actualités</span>
          </button>

          {/* Chats Tab */}
          <button
            onClick={() => setScreen('chats')}
            className={`relative flex flex-col items-center space-y-1 py-1 transition ${
              currentScreen === 'chats' ? 'text-rose-500 font-medium' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <MessageSquare className={`h-6 w-6 ${currentScreen === 'chats' ? 'fill-rose-100' : ''}`} />
            <span className="text-[10px]">Messages</span>
            {unreadMessagesCount > 0 && (
              <span className="absolute -top-1 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white">
                {unreadMessagesCount}
              </span>
            )}
          </button>

          {/* Profile Tab */}
          <button
            onClick={() => setScreen('profile')}
            className={`flex flex-col items-center space-y-1 py-1 transition ${
              currentScreen === 'profile' ? 'text-rose-500 font-medium' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <User className="h-6 w-6" />
            <span className="text-[10px]">Mon Profil</span>
          </button>
        </div>
      </nav>
    </>
  );
}
