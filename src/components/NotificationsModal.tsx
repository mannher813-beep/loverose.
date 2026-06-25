import { useState, useEffect } from 'react';
import { 
  X, 
  Bell, 
  CheckCircle, 
  Heart, 
  MessageSquare, 
  Sparkles,
  UserCheck,
  CheckCheck
} from 'lucide-react';
import { Notification, Profile } from '../types';
import { dbService } from '../services/db';

interface NotificationsModalProps {
  currentUser: Profile;
  onClose: () => void;
  onNotificationRead: () => void;
}

export default function NotificationsModal({ currentUser, onClose, onNotificationRead }: NotificationsModalProps) {
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifs();

    // Subscribe to realtime notification updates
    const channelKey = `notifications:${currentUser.uid}`;
    const unsubscribe = dbService.subscribeRealtime(channelKey, () => {
      fetchNotifs();
    });

    return () => {
      unsubscribe();
    };
  }, [currentUser.uid]);

  const fetchNotifs = async () => {
    try {
      const list = await dbService.getNotifications(currentUser.uid);
      setNotifs(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await dbService.markAllNotificationsRead(currentUser.uid);
      fetchNotifs();
      onNotificationRead();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      await dbService.markNotificationRead(id);
      fetchNotifs();
      onNotificationRead();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end p-4 bg-slate-900/60 backdrop-blur-xs" id="notifications-modal">
      <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl border border-slate-100 max-h-[85vh] flex flex-col mt-12 animate-slide-up">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
          <div className="flex items-center space-x-1.5">
            <Bell className="h-5 w-5 text-rose-500 fill-rose-100 animate-pulse" />
            <h2 className="font-display font-bold text-slate-800 text-sm">Notifications</h2>
          </div>
          
          <div className="flex items-center space-x-2">
            {notifs.some(n => !n.lu) && (
              <button
                onClick={handleMarkAllRead}
                className="text-[10px] font-bold text-rose-500 hover:text-rose-600 flex items-center space-x-0.5"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                <span>Tout lire</span>
              </button>
            )}
            <button 
              onClick={onClose}
              className="h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Notifications body stream */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-50 p-4 space-y-3">
          {loading ? (
            <div className="text-center py-6">
              <div className="h-5 w-5 border-2 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            </div>
          ) : notifs.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-xs text-slate-400">Aucune notification pour le moment.</p>
            </div>
          ) : (
            notifs.map((n) => {
              // Determine visual accent based on notification type
              let Icon = Bell;
              let iconColor = 'text-blue-500 bg-blue-50';
              if (n.type === 'match') {
                Icon = Sparkles;
                iconColor = 'text-rose-500 bg-rose-50';
              } else if (n.type === 'message') {
                Icon = MessageSquare;
                iconColor = 'text-emerald-500 bg-emerald-50';
              } else if (n.type === 'credit') {
                Icon = CheckCircle;
                iconColor = 'text-yellow-600 bg-yellow-50';
              }

              return (
                <div
                  key={n.id}
                  onClick={() => handleMarkRead(n.id)}
                  className={`flex space-x-3 p-3 rounded-2xl cursor-pointer transition relative ${
                    n.lu ? 'opacity-70 hover:opacity-100' : 'bg-rose-50/20 shadow-xs'
                  }`}
                >
                  {/* Sender thumbnail / type icon */}
                  {n.sender_avatar && n.sender_avatar.length > 5 ? (
                    <div className="h-10 w-10 rounded-full overflow-hidden border border-slate-100 bg-slate-100 shrink-0">
                      <img src={n.sender_avatar} alt={n.sender_name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                  ) : (
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${iconColor}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                  )}

                  {/* Text details */}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-slate-700 leading-relaxed font-medium">
                      {n.content}
                    </p>
                    <span className="text-[9px] text-slate-400 block mt-1">
                      {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  {/* Unread circle stamp */}
                  {!n.lu && (
                    <span className="h-2 w-2 rounded-full bg-rose-500 absolute top-3 right-3"></span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
