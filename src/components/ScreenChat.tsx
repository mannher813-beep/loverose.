import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  ChevronLeft, 
  CheckCheck, 
  Sparkles, 
  AlertCircle, 
  ShieldAlert, 
  Wallet, 
  HelpCircle,
  Clock,
  Phone,
  Video,
  Info
} from 'lucide-react';
import { Profile, Match, Message, CREDIT_PACKS } from '../types';
import { dbService } from '../services/db';

interface ScreenChatProps {
  currentUser: Profile;
  userCredits: number;
  onCreditsUpdated: (newBalance: number) => void;
  openPremiumModal: () => void;
  selectedMatchIdFromOutside: string | null;
  onClearSelectedMatch: () => void;
}

export default function ScreenChat({
  currentUser,
  userCredits,
  onCreditsUpdated,
  openPremiumModal,
  selectedMatchIdFromOutside,
  onClearSelectedMatch
}: ScreenChatProps) {
  const [matches, setMatches] = useState<(Match & { partner: Profile; freeMessagesLeft: number })[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<(Match & { partner: Profile; freeMessagesLeft: number }) | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [blockReason, setBlockReason] = useState('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load matches
  useEffect(() => {
    fetchMatches();

    // Subscribe to realtime changes on notifications/matches
    const unsubscribeMatches = dbService.subscribeRealtime('matches', () => {
      fetchMatches();
    });

    return () => {
      unsubscribeMatches();
    };
  }, []);

  // Respond to selectedMatchIdFromOutside
  useEffect(() => {
    if (selectedMatchIdFromOutside && matches.length > 0) {
      const match = matches.find(m => m.id === selectedMatchIdFromOutside);
      if (match) {
        setSelectedMatch(match);
        fetchMessages(match.id);
        onClearSelectedMatch(); // Clear so it doesn't loop
      }
    }
  }, [selectedMatchIdFromOutside, matches]);

  // Subscribe to message updates in real time for selected match
  useEffect(() => {
    if (!selectedMatch) return;

    // Fetch initial messages
    fetchMessages(selectedMatch.id);

    // Subscribe to messages in real time (simulated or real Supabase channel)
    const channelKey = `messages:${selectedMatch.id}`;
    const unsubscribeMessages = dbService.subscribeRealtime(channelKey, () => {
      fetchMessages(selectedMatch.id);
      // Re-fetch matches to update last message preview and free counter
      fetchMatches();
    });

    return () => {
      unsubscribeMessages();
    };
  }, [selectedMatch?.id]);

  // Scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchMatches = async () => {
    setLoadingMatches(true);
    try {
      const all = await dbService.getMatches(currentUser.uid);
      setMatches(all);
      
      // Update selectedMatch reference if it was already open
      if (selectedMatch) {
        const updated = all.find(m => m.id === selectedMatch.id);
        if (updated) setSelectedMatch(updated);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMatches(false);
    }
  };

  const fetchMessages = async (matchId: string) => {
    setLoadingMessages(true);
    try {
      const list = await dbService.getMessages(matchId);
      setMessages(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMessages(false);
    }
  };

  // Helper validation for typed message
  const getMessageStats = (text: string) => {
    const trimmed = text.trim();
    const words = trimmed.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const hasNumbers = /\d/.test(text);
    return { wordCount, hasNumbers };
  };

  const stats = getMessageStats(inputText);
  const isFreeAttempt = selectedMatch ? selectedMatch.freeMessagesLeft > 0 : false;
  
  // Real-time checks
  const isWordCountExceeded = isFreeAttempt && stats.wordCount > 10;
  const containsNumbersInFree = isFreeAttempt && stats.hasNumbers;
  const isInputInvalid = isWordCountExceeded || containsNumbersInFree || !inputText.trim();

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMatch || isInputInvalid) return;

    const stats = getMessageStats(inputText);

    if (isFreeAttempt) {
      if (stats.wordCount > 10) {
        alert("Erreur : Votre message gratuit fait plus de 10 mots !");
        return;
      }
      if (stats.hasNumbers) {
        alert("Erreur : Les messages gratuits ne doivent pas contenir de chiffres.");
        return;
      }
    } else {
      if (userCredits <= 0) {
        // Trigger purchase dialog instead
        openPremiumModal();
        return;
      }
    }

    try {
      const sent = await dbService.sendMessage(selectedMatch.id, currentUser.uid, inputText);
      setInputText('');
      
      // Append locally
      setMessages(prev => [...prev, sent]);

      // Deduct credit client side if paid
      if (!sent.is_free) {
        onCreditsUpdated(userCredits - 1);
      }

      // Re-fetch match info to update free message count & previews
      const all = await dbService.getMatches(currentUser.uid);
      setMatches(all);
      const updated = all.find(m => m.id === selectedMatch.id);
      if (updated) setSelectedMatch(updated);
    } catch (err: any) {
      alert(err.message || "Une erreur est survenue lors de l'envoi.");
    }
  };

  const handleBlockUser = async () => {
    if (!selectedMatch || !blockReason) return;
    try {
      await dbService.reportUser(currentUser.uid, selectedMatch.partner.uid, `BLOQUER/SIGNALER : ${blockReason}`);
      alert(`L'utilisateur ${selectedMatch.partner.name} a été bloqué et signalé. Vous ne verrez plus ses messages.`);
      setSelectedMatch(null);
      fetchMatches();
    } catch (err) {
      console.error(err);
    } finally {
      setShowBlockModal(false);
      setBlockReason('');
    }
  };

  return (
    <div className="flex h-full bg-slate-50 pb-20" id="chats-container">
      {/* 1. CHAT LIST SIDEBAR / VIEW */}
      {!selectedMatch ? (
        <div className="flex-1 flex flex-col h-full bg-white">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <h1 className="font-display text-xl font-bold text-slate-800">Vos Matchs</h1>
            <div className="flex items-center space-x-1.5 px-3 py-1 bg-slate-50 border border-slate-100 rounded-full text-xs font-semibold text-slate-600">
              <Wallet className="h-3.5 w-3.5 text-rose-500" />
              <span>Solde : {userCredits}</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
            {loadingMatches ? (
              <div className="text-center py-12">
                <div className="h-6 w-6 border-2 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                <p className="text-xs text-slate-500">Chargement de vos conversations...</p>
              </div>
            ) : matches.length === 0 ? (
              <div className="text-center py-24 px-6">
                <div className="h-14 w-14 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="h-6 w-6 text-rose-300" />
                </div>
                <h4 className="font-display font-bold text-slate-800 text-sm">Pas encore de match</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                  Continuez à swiper les profils pour obtenir vos premiers matchs et démarrer la discussion !
                </p>
              </div>
            ) : (
              matches.map((m) => {
                const partner = m.partner;
                return (
                  <div
                    key={m.id}
                    onClick={() => {
                      setSelectedMatch(m);
                      fetchMessages(m.id);
                    }}
                    className="flex items-center space-x-3 p-4 hover:bg-slate-50 cursor-pointer transition relative"
                  >
                    {/* Companion avatar */}
                    <div className="relative">
                      <div className="h-12 w-12 rounded-full overflow-hidden border border-rose-100 shadow-sm bg-slate-100">
                        <img src={partner.avatar_url} alt={partner.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                      <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white"></span>
                    </div>

                    {/* Metadata & Preview text */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-1">
                          <span className="font-display font-bold text-sm text-slate-800 line-clamp-1">{partner.name}</span>
                          {partner.verified && (
                            <span className="h-3.5 w-3.5 bg-sky-500 text-white rounded-full flex items-center justify-center text-[8px] font-bold">✓</span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400">
                          {m.last_message_time ? new Date(m.last_message_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 truncate mt-0.5">{m.last_message}</p>
                      
                      {/* Free balance tag */}
                      <div className="flex items-center justify-between mt-2">
                        {m.freeMessagesLeft > 0 ? (
                          <span className="text-[9px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                            {m.freeMessagesLeft} messages gratuits restants
                          </span>
                        ) : (
                          <span className="text-[9px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                            Mode payant (1 crédit / msg)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        /* 2. CHAT ROOM VIEW */
        <div className="flex-1 flex flex-col h-full bg-slate-50 relative">
          {/* Header */}
          <div className="bg-white border-b border-slate-100 px-3 py-2.5 flex items-center justify-between sticky top-0 z-10 shadow-xs">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => {
                  setSelectedMatch(null);
                  fetchMatches();
                }}
                className="p-1 text-slate-400 hover:text-slate-600 transition"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>

              <div className="flex items-center space-x-2">
                <div className="h-10 w-10 rounded-full overflow-hidden border border-slate-100 bg-slate-100">
                  <img src={selectedMatch.partner.avatar_url} alt={selectedMatch.partner.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div>
                  <div className="flex items-center space-x-1">
                    <span className="font-display font-bold text-sm text-slate-800">{selectedMatch.partner.name}</span>
                    {selectedMatch.partner.verified && (
                      <span className="h-3.5 w-3.5 bg-sky-500 text-white rounded-full flex items-center justify-center text-[8px] font-bold">✓</span>
                    )}
                  </div>
                  <span className="text-[9px] font-medium text-emerald-500 flex items-center space-x-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>En ligne</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Header utilities */}
            <div className="flex items-center space-x-2">
              <button 
                onClick={() => alert("Fonctionnalité Premium bientôt disponible ! Obtenez l'abonnement VIP pour débloquer les appels.")}
                className="p-2 text-slate-400 hover:text-rose-500 transition"
              >
                <Phone className="h-4 w-4" />
              </button>
              <button
                onClick={() => setShowBlockModal(true)}
                className="p-2 text-slate-400 hover:text-rose-600 transition"
                title="Bloquer / Signaler"
              >
                <ShieldAlert className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 flex flex-col">
            {/* Free/Paid visual guidelines intro banner */}
            <div className="bg-gradient-to-r from-rose-500/5 to-rose-600/5 border border-rose-100 rounded-2xl p-3 text-center text-[10px] text-slate-500 max-w-sm mx-auto space-y-1 mb-2">
              <span className="font-display font-bold text-rose-600 flex items-center justify-center space-x-1">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Règles de Messagerie LoveRose</span>
              </span>
              <p className="leading-relaxed">
                Chaque match vous offre <strong className="text-rose-500">3 messages gratuits</strong>.
                Chaque message gratuit est limité à <strong className="text-slate-800">10 mots maximum</strong>, et composé de <strong className="text-slate-800">lettres uniquement</strong> (aucun chiffre).
                Au-delà, chaque message consomme <strong className="text-rose-600">1 crédit</strong>.
              </p>
            </div>

            {loadingMessages ? (
              <div className="text-center py-6">
                <div className="h-5 w-5 border-2 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
              </div>
            ) : messages.length === 0 ? (
              <p className="text-[10px] text-center text-slate-400 my-auto">
                Aucun message. Envoyez le premier message pour briser la glace ! 🧊
              </p>
            ) : (
              messages.map((msg) => {
                const isMe = msg.sender_id === currentUser.uid;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col max-w-[80%] ${isMe ? 'self-end items-end' : 'self-start items-start'}`}
                  >
                    <div
                      className={`px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                        isMe
                          ? 'bg-gradient-to-tr from-rose-500 to-pink-600 text-white rounded-tr-none'
                          : 'bg-white text-slate-800 rounded-tl-none border border-slate-100 shadow-xs'
                      }`}
                    >
                      {msg.contenu}
                    </div>
                    
                    {/* Stamp tag below message */}
                    <div className="flex items-center space-x-1.5 mt-1 text-[8px] text-slate-400 px-1">
                      <span>{msg.is_free ? 'Gratuit 🌹' : 'Payant 💳'}</span>
                      <span>•</span>
                      <span>{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      {isMe && <CheckCheck className="h-3 w-3 text-rose-500" />}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Typed warning alerts */}
          {inputText && (
            <div className="px-4 py-1.5 bg-rose-50 border-t border-rose-100 flex items-center justify-between text-[10px] font-semibold text-rose-600">
              <div className="flex items-center space-x-1">
                <Info className="h-3.5 w-3.5" />
                {isFreeAttempt ? (
                  <span>
                    {containsNumbersInFree 
                      ? "Pas de chiffres autorisés !" 
                      : isWordCountExceeded 
                        ? `Limite dépassée : ${stats.wordCount}/10 mots` 
                        : `Message Gratuit : ${stats.wordCount}/10 mots`
                    }
                  </span>
                ) : (
                  <span>Message payant : coûte 1 crédit (Solde : {userCredits})</span>
                )}
              </div>
              <span className={`px-1.5 rounded-full ${isInputInvalid ? 'bg-rose-200 text-rose-800' : 'bg-rose-100'}`}>
                {stats.wordCount} {stats.wordCount === 1 ? 'mot' : 'mots'}
              </span>
            </div>
          )}

          {/* Footer Input Bar */}
          <form onSubmit={handleSendMessage} className="bg-white border-t border-slate-100 p-3 flex items-center space-x-2 sticky bottom-0 z-10">
            <input
              type="text"
              placeholder={
                selectedMatch.freeMessagesLeft > 0 
                  ? "Votre message gratuit (max 10 mots, sans chiffres)..." 
                  : "Votre message (1 crédit)..."
              }
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 border border-slate-200 rounded-full px-4 py-2.5 text-xs focus:ring-rose-500 focus:border-rose-500"
            />
            
            <button
              type="submit"
              disabled={isInputInvalid}
              className={`h-9 w-9 rounded-full flex items-center justify-center text-white transition ${
                isInputInvalid
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-gradient-to-tr from-rose-500 to-pink-600 shadow-sm shadow-rose-200 hover:from-rose-600 active:scale-95'
              }`}
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Block/Report User Modal */}
      {showBlockModal && selectedMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-xl border border-slate-100">
            <h3 className="font-display text-lg font-bold text-slate-800 mb-2 text-rose-600">Bloquer et Signaler</h3>
            <p className="text-xs text-slate-500 mb-4">
              Êtes-vous sûr de vouloir bloquer {selectedMatch.partner.name} ? Cette action est irréversible et supprimera votre match.
            </p>

            <textarea
              className="w-full border border-slate-200 rounded-xl p-3 text-xs focus:ring-rose-500 focus:border-rose-500 mb-4"
              rows={3}
              placeholder="Pourquoi bloquez-vous cet utilisateur ? (ex: Spam, impoli, etc.)"
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
            />

            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowBlockModal(false);
                  setBlockReason('');
                }}
                className="flex-1 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              >
                Annuler
              </button>
              <button
                onClick={handleBlockUser}
                disabled={!blockReason}
                className="flex-1 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white disabled:opacity-50 transition"
              >
                Bloquer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
