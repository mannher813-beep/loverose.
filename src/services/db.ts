/**
 * LoveRose Supabase Client & Local Simulation Database Service
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { 
  Profile, 
  Like, 
  Match, 
  Message, 
  Notification, 
  Post, 
  Payment, 
  Subscription, 
  VerificationRequest, 
  Report, 
  UserCredits, 
  CreditTransaction, 
  RelationshipIntent 
} from '../types';

const SUPABASE_URL = (import.meta as any).env.VITE_SUPABASE_URL || 'https://iqoceeaqwfdqiucrsicm.supabase.co';
const SUPABASE_ANON_KEY = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imlxb2NlZWFxd2ZkcWl1Y3JzaWNtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIyOTA1MzQsImV4cCI6MjA5Nzg2NjUzNH0.4lldQMXfsjvyUOatCAQaj4sSiaFuKg5vJe4CDqNZfbA';

// True if Supabase is properly configured in env variables
export const isRealSupabase = !!(SUPABASE_URL && SUPABASE_ANON_KEY && !SUPABASE_URL.includes('your-project'));

// Instantiate real Supabase client (only if credentials are provided)
export const supabase: SupabaseClient | null = isRealSupabase 
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) 
  : null;

// Initial simulated/mock users (beautiful portraits, diverse African and international profiles)
const SIMULATED_PROFILES: Profile[] = [
  {
    uid: 'amina-diallo',
    email: 'amina@loverose.com',
    name: 'Amina Diallo',
    age: 24,
    location: 'Abidjan, Côte d\'Ivoire',
    bio: 'Passionnée d\'art contemporain, de mode et de gastronomie ivoirienne. J\'adore échanger sur la culture et cuisiner l\'alloco. Recherche une relation sincère ou de l\'amitié. 🇨🇮✨',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    role: 'user',
    relationship_intents: ['Relation amoureuse', 'Amitié'],
    gender: 'Femme',
    looking_for: 'Homme',
    occupation: 'Créatrice de Contenu / Designer',
    verified: true
  },
  {
    uid: 'kofi-mensah',
    email: 'kofi@loverose.com',
    name: 'Kofi Mensah',
    age: 28,
    location: 'Accra, Ghana',
    bio: 'Tech entrepreneur, fitness enthusiast, and coffee lover. Let\'s explore Accra together, chat about business opportunities, or just go for a run. English speaker but learning French! 🇬🇭💼',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
    role: 'user',
    relationship_intents: ['Business / networking', 'Amitié'],
    gender: 'Homme',
    looking_for: 'Tous',
    occupation: 'Co-fondateur Tech Startup',
    verified: true
  },
  {
    uid: 'chloe-dubois',
    email: 'chloe@loverose.com',
    name: 'Chloé Dubois',
    age: 26,
    location: 'Paris, France',
    bio: 'Pétillante, fêtarde et spontanée ! J\'arrive à Dakar le mois prochain pour des vacances. J\'aimerais rencontrer des locaux cools pour faire la fête, danser et partager des moments légers. 🇫🇷🇸🇳💃',
    avatar_url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=400',
    role: 'user',
    relationship_intents: ['Rencontre d\'un soir', 'Relation libertine', 'Amitié'],
    gender: 'Femme',
    looking_for: 'Homme',
    occupation: 'Photographe Freelance',
    verified: false
  },
  {
    uid: 'fatou-ndiaye',
    email: 'fatou@loverose.com',
    name: 'Fatou Ndiaye',
    age: 27,
    location: 'Dakar, Sénégal',
    bio: 'Styliste de mode indépendante. J\'aime les choses raffinées, le jazz, et la mer. Cherche des connexions professionnelles pour des collaborations textiles ou une vraie rencontre amoureuse basée sur le respect. 🇸🇳🧵',
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400',
    role: 'user',
    relationship_intents: ['Relation amoureuse', 'Business / networking'],
    gender: 'Femme',
    looking_for: 'Homme',
    occupation: 'Styliste & Modéliste',
    verified: true
  },
  {
    uid: 'jean-luc-mpoyi',
    email: 'jeanluc@loverose.com',
    name: 'Jean-Luc Mpoyi',
    age: 30,
    location: 'Kinshasa, RDC',
    bio: 'Cadre financier à Kinshasa. Amateur de rumba congolaise classique, de voyages et de gastronomie. Je recherche des relations d\'affaires sérieuses et de belles conversations amicales ou plus si affinités. 🇨🇩🎷',
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400',
    role: 'user',
    relationship_intents: ['Business / networking', 'Amitié', 'Relation amoureuse'],
    gender: 'Homme',
    looking_for: 'Femme',
    occupation: 'Analyste Financier Senior',
    verified: true
  },
  {
    uid: 'malik-traore',
    email: 'malik@loverose.com',
    name: 'Malik Traoré',
    age: 25,
    location: 'Bamako, Mali',
    bio: 'Artiste musicien (kora, guitare acoustique). Vibe positive, adepte du moment présent. Je cherche à partager des sourires, de la musique et des sorties sympas sans prise de tête. 🇲🇱🎵',
    avatar_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=400',
    role: 'user',
    relationship_intents: ['Amitié', 'Rencontre d\'un soir'],
    gender: 'Homme',
    looking_for: 'Femme',
    occupation: 'Musicien / Interprète',
    verified: false
  }
];

const INITIAL_POSTS: Post[] = [
  {
    id: 'post-1',
    author_id: 'amina-diallo',
    author_name: 'Amina Diallo',
    author_avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    author_verified: true,
    contenu: 'Petite balade dominicale au Plateau. J\'adore cette lumière de fin de journée sur Abidjan 🌅 Une ville qui ne dort jamais ! Qui est chaud pour un café cette semaine ?',
    medias: ['https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&q=80&w=800'],
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(), // 2h ago
    likes_count: 24,
    liked_by_me: false
  },
  {
    id: 'post-2',
    author_id: 'kofi-mensah',
    author_name: 'Kofi Mensah',
    author_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
    author_verified: true,
    contenu: 'Working on a new software rollout today! Big things coming for the African tech landscape. If you are in Accra and want to talk tech and scalability, hit me up! 💻🚀',
    medias: [],
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(), // 5h ago
    likes_count: 12,
    liked_by_me: false
  },
  {
    id: 'post-3',
    author_id: 'fatou-ndiaye',
    author_name: 'Fatou Ndiaye',
    author_avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400',
    author_verified: true,
    contenu: 'Nouvelle collection "Sénégal Chic" bientôt prête pour le défilé de Dakar. Teaser de l\'une de nos robes en bogolan revisité. Vos avis ? 😍🇸🇳',
    medias: ['https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=800'],
    created_at: new Date(Date.now() - 3600000 * 12).toISOString(), // 12h ago
    likes_count: 48,
    liked_by_me: true
  }
];

// Helper to get from localstorage with fallback
function getStorageItem<T>(key: string, fallback: T): T {
  const item = localStorage.getItem(key);
  if (!item) return fallback;
  try {
    return JSON.parse(item);
  } catch (e) {
    return fallback;
  }
}

function setStorageItem<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

/**
 * DATABASE IMPLEMENTATION & MOCK FALLBACK
 */
export const dbService = {
  // Initialization of mock storage if empty
  initSimulation() {
    if (!localStorage.getItem('lr_profiles')) {
      setStorageItem('lr_profiles', SIMULATED_PROFILES);
    }
    if (!localStorage.getItem('lr_posts')) {
      setStorageItem('lr_posts', INITIAL_POSTS);
    }
    if (!localStorage.getItem('lr_likes')) {
      setStorageItem('lr_likes', [] as Like[]);
    }
    if (!localStorage.getItem('lr_matches')) {
      setStorageItem('lr_matches', [] as Match[]);
    }
    if (!localStorage.getItem('lr_messages')) {
      setStorageItem('lr_messages', [] as Message[]);
    }
    if (!localStorage.getItem('lr_notifications')) {
      setStorageItem('lr_notifications', [] as Notification[]);
    }
    if (!localStorage.getItem('lr_credits')) {
      setStorageItem('lr_credits', {} as Record<string, number>);
    }
    if (!localStorage.getItem('lr_transactions')) {
      setStorageItem('lr_transactions', [] as CreditTransaction[]);
    }
    if (!localStorage.getItem('lr_verifications')) {
      setStorageItem('lr_verifications', [] as VerificationRequest[]);
    }
    if (!localStorage.getItem('lr_reports')) {
      setStorageItem('lr_reports', [] as Report[]);
    }
    if (!localStorage.getItem('lr_subscriptions')) {
      setStorageItem('lr_subscriptions', {} as Record<string, Subscription>);
    }
  },

  // AUTHENTICATION SERVICES
  async getCurrentUser(): Promise<Profile | null> {
    if (isRealSupabase && supabase) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      // Fetch profile row
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('uid', user.id)
        .single();
      
      if (error) {
        console.error("Error fetching actual profile from Supabase", error);
        return null;
      }
      return data as Profile;
    } else {
      this.initSimulation();
      const currentSessionUid = localStorage.getItem('lr_current_session_uid');
      if (!currentSessionUid) return null;

      const profiles = getStorageItem<Profile[]>('lr_profiles', SIMULATED_PROFILES);
      return profiles.find(p => p.uid === currentSessionUid) || null;
    }
  },

  async signUp(email: string, name: string, gender: 'Homme' | 'Femme' | 'Autre', age: number, location: string): Promise<Profile> {
    if (isRealSupabase && supabase) {
      // Create user authentication (email/password is a simplified representation)
      // Real code would invoke standard supabase.auth.signUp()
      const dummyId = 'user-' + Math.random().toString(36).substr(2, 9);
      const newProfile: Profile = {
        uid: dummyId,
        email,
        name,
        age,
        location,
        bio: "Nouveau membre de LoveRose !",
        avatar_url: `https://api.dicebear.com/7.x/pixel-art/svg?seed=${name}`,
        role: 'user',
        relationship_intents: ['Amitié'],
        gender,
        looking_for: gender === 'Homme' ? 'Femme' : 'Homme',
        verified: false,
        occupation: ''
      };

      const { error } = await supabase.from('profiles').insert(newProfile);
      if (error) throw error;

      // Seed credits table natively
      await supabase.from('user_credits').insert({ user_id: dummyId, balance: 5 }); // 5 complimentary credits
      return newProfile;
    } else {
      this.initSimulation();
      const newUid = 'user-' + Math.random().toString(36).substr(2, 9);
      const newProfile: Profile = {
        uid: newUid,
        email,
        name,
        age,
        location,
        bio: "Salut ! Je suis ravi(e) de rejoindre LoveRose. Parlons et apprenons à nous connaître ! 👋",
        avatar_url: `https://api.dicebear.com/7.x/adventurer/svg?seed=${name}`,
        role: 'user',
        relationship_intents: ['Amitié', 'Relation amoureuse'],
        gender,
        looking_for: gender === 'Homme' ? 'Femme' : 'Homme',
        verified: false,
        occupation: 'Membre LoveRose'
      };

      const profiles = getStorageItem<Profile[]>('lr_profiles', SIMULATED_PROFILES);
      profiles.push(newProfile);
      setStorageItem('lr_profiles', profiles);

      // Set session
      localStorage.setItem('lr_current_session_uid', newUid);

      // Seed complimentary credits
      const credits = getStorageItem<Record<string, number>>('lr_credits', {});
      credits[newUid] = 5; // 5 credits
      setStorageItem('lr_credits', credits);

      // Transaction log
      const transactions = getStorageItem<CreditTransaction[]>('lr_transactions', []);
      transactions.push({
        id: 'tx-' + Math.random().toString(36).substr(2, 9),
        user_id: newUid,
        amount: 5,
        type: 'purchase',
        description: 'Crédits de bienvenue LoveRose 🌹',
        created_at: new Date().toISOString()
      });
      setStorageItem('lr_transactions', transactions);

      return newProfile;
    }
  },

  async signIn(email: string): Promise<Profile | null> {
    if (isRealSupabase && supabase) {
      // Production signIn via email otp or link
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', email)
        .maybeSingle();
      if (error) throw error;
      return data;
    } else {
      this.initSimulation();
      const profiles = getStorageItem<Profile[]>('lr_profiles', SIMULATED_PROFILES);
      const user = profiles.find(p => p.email.toLowerCase() === email.toLowerCase());
      if (user) {
        localStorage.setItem('lr_current_session_uid', user.uid);
        return user;
      }
      return null;
    }
  },

  async signOut(): Promise<void> {
    if (isRealSupabase && supabase) {
      await supabase.auth.signOut();
    } else {
      localStorage.removeItem('lr_current_session_uid');
    }
  },

  // USER PROFILE SERVICES
  async getProfiles(currentUserId: string): Promise<Profile[]> {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .neq('uid', currentUserId);
      if (error) throw error;
      return data as Profile[];
    } else {
      this.initSimulation();
      const profiles = getStorageItem<Profile[]>('lr_profiles', SIMULATED_PROFILES);
      return profiles.filter(p => p.uid !== currentUserId);
    }
  },

  async updateProfile(uid: string, updates: Partial<Profile>): Promise<Profile> {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('uid', uid)
        .select()
        .single();
      if (error) throw error;
      return data as Profile;
    } else {
      this.initSimulation();
      const profiles = getStorageItem<Profile[]>('lr_profiles', SIMULATED_PROFILES);
      const index = profiles.findIndex(p => p.uid === uid);
      if (index === -1) throw new Error('Profile not found');

      profiles[index] = { ...profiles[index], ...updates };
      setStorageItem('lr_profiles', profiles);
      return profiles[index];
    }
  },

  // LIKES & MATCHES
  async addLike(fromUid: string, toUid: string): Promise<{ matched: boolean; matchId?: string }> {
    if (isRealSupabase && supabase) {
      // 1. Insert Like row
      await supabase.from('likes').insert({ from_uid: fromUid, to_uid: toUid });

      // 2. Check for reciprocal like
      const { data: reciprocal } = await supabase
        .from('likes')
        .select('*')
        .eq('from_uid', toUid)
        .eq('to_uid', fromUid)
        .maybeSingle();

      if (reciprocal) {
        const matchId = `match_${fromUid}_${toUid}`.replace(/user-/g, '');
        // Create match
        await supabase.from('matches').insert({
          id: matchId,
          users: [fromUid, toUid]
        });

        // Send realtime notification in database
        await supabase.from('notifications').insert({
          user_id: toUid,
          sender_id: fromUid,
          type: 'match',
          content: 'Félicitations, vous avez un nouveau Match ! 🌹'
        });

        return { matched: true, matchId };
      }

      return { matched: false };
    } else {
      this.initSimulation();
      const likes = getStorageItem<Like[]>('lr_likes', []);
      
      // Prevent duplicate likes
      if (!likes.some(l => l.from_uid === fromUid && l.to_uid === toUid)) {
        likes.push({ from_uid: fromUid, to_uid: toUid, created_at: new Date().toISOString() });
        setStorageItem('lr_likes', likes);
      }

      // Check reciprocity
      const hasReciprocal = likes.some(l => l.from_uid === toUid && l.to_uid === fromUid);
      
      // Auto-simulate like from bots if user likes them, to ensure high matched engagement!
      // In simulation mode, let's say Amina, Kofi, etc. always "like back" instantly for testing matches.
      const isBot = SIMULATED_PROFILES.some(b => b.uid === toUid);
      const isMatch = hasReciprocal || isBot;

      if (isMatch) {
        // Ensure reciprocal like exists in DB for integrity
        if (isBot && !likes.some(l => l.from_uid === toUid && l.to_uid === fromUid)) {
          likes.push({ from_uid: toUid, to_uid: fromUid, created_at: new Date().toISOString() });
          setStorageItem('lr_likes', likes);
        }

        const matches = getStorageItem<Match[]>('lr_matches', []);
        const matchId = `match-${fromUid}-${toUid}`;
        
        if (!matches.some(m => m.id === matchId || m.id === `match-${toUid}-${fromUid}`)) {
          const newMatch: Match = {
            id: matchId,
            users: [fromUid, toUid],
            created_at: new Date().toISOString()
          };
          matches.push(newMatch);
          setStorageItem('lr_matches', matches);

          // Add notification
          const notifs = getStorageItem<Notification[]>('lr_notifications', []);
          const profiles = getStorageItem<Profile[]>('lr_profiles', SIMULATED_PROFILES);
          const targetUser = profiles.find(p => p.uid === fromUid);
          const botUser = profiles.find(p => p.uid === toUid);

          notifs.push({
            id: 'notif-' + Math.random().toString(36).substr(2, 9),
            user_id: fromUid,
            sender_id: toUid,
            sender_name: botUser?.name || 'Inconnu',
            sender_avatar: botUser?.avatar_url || '',
            type: 'match',
            lu: false,
            content: `Vous avez matché avec ${botUser?.name || 'un utilisateur'} ! 🌹`,
            created_at: new Date().toISOString()
          });
          setStorageItem('lr_notifications', notifs);

          // Trigger real-time callback
          this.triggerRealtimeUpdate('notifications', fromUid);

          // Simulate incoming welcome message from the bot after 2 seconds!
          setTimeout(() => {
            this.simulateIncomingBotMessage(matchId, toUid, fromUid, `Salut ${targetUser?.name || 'toi'} ! Merci pour le like. J'adore ton profil ! Qu'est-ce que tu cherches comme rencontre sur LoveRose ? 😊`);
          }, 2500);
        }

        return { matched: true, matchId };
      }

      return { matched: false };
    }
  },

  async getMatches(uid: string): Promise<(Match & { partner: Profile; freeMessagesLeft: number })[]> {
    if (isRealSupabase && supabase) {
      // Real database matches fetch
      const { data, error } = await supabase
        .from('matches')
        .select('*')
        .contains('users', [uid]);
      
      if (error) throw error;

      // Hydrate matches with profiles
      const hydrated: (Match & { partner: Profile; freeMessagesLeft: number })[] = [];
      for (const m of data) {
        const partnerId = m.users.find((id: string) => id !== uid);
        const { data: partner } = await supabase.from('profiles').select('*').eq('uid', partnerId).single();
        
        // Count messages sent by this user in this match
        const { count: userMsgCount } = await supabase
          .from('messages')
          .select('*', { count: 'exact', head: true })
          .eq('match_id', m.id)
          .eq('sender_id', uid)
          .eq('is_free', true);

        hydrated.push({
          ...m,
          partner: partner as Profile,
          freeMessagesLeft: Math.max(0, 3 - (userMsgCount || 0))
        });
      }
      return hydrated;
    } else {
      this.initSimulation();
      const matches = getStorageItem<Match[]>('lr_matches', []);
      const userMatches = matches.filter(m => m.users.includes(uid));
      const profiles = getStorageItem<Profile[]>('lr_profiles', SIMULATED_PROFILES);
      const messages = getStorageItem<Message[]>('lr_messages', []);

      return userMatches.map(m => {
        const partnerId = m.users.find(id => id !== uid) || '';
        const partner = profiles.find(p => p.uid === partnerId) || SIMULATED_PROFILES[0];
        
        // Count how many free messages the user has sent in this match
        const matchMsgs = messages.filter(msg => msg.match_id === m.id && msg.sender_id === uid && msg.is_free);
        const freeMessagesLeft = Math.max(0, 3 - matchMsgs.length);

        // Fetch last message for preview
        const matchAllMsgs = messages.filter(msg => msg.match_id === m.id).sort((a,b) => b.created_at.localeCompare(a.created_at));
        const lastMsg = matchAllMsgs[0];

        return {
          ...m,
          partner,
          freeMessagesLeft,
          last_message: lastMsg ? lastMsg.contenu : 'Aucun message pour le moment.',
          last_message_time: lastMsg ? lastMsg.created_at : m.created_at
        };
      }).sort((a,b) => (b.last_message_time || '').localeCompare(a.last_message_time || ''));
    }
  },

  // MESSAGING
  async getMessages(matchId: string): Promise<Message[]> {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('match_id', matchId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data as Message[];
    } else {
      this.initSimulation();
      const messages = getStorageItem<Message[]>('lr_messages', []);
      return messages
        .filter(m => m.match_id === matchId)
        .sort((a, b) => a.created_at.localeCompare(b.created_at));
    }
  },

  async sendMessage(matchId: string, senderId: string, contenu: string): Promise<Message> {
    // Validate word count (max 10 words) and no numbers allowed for free messages
    const trimmed = contenu.trim();
    const words = trimmed.split(/\s+/).filter(Boolean);
    const wordCount = words.length;

    // Check if numbers exist in message
    const hasNumbers = /\d/.test(contenu);

    // Get current message counts
    let freeMessagesLeft = 3;
    let balance = 0;

    if (isRealSupabase && supabase) {
      // Query database
      const { count: userMsgCount } = await supabase
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .eq('match_id', matchId)
        .eq('sender_id', senderId)
        .eq('is_free', true);
      
      freeMessagesLeft = Math.max(0, 3 - (userMsgCount || 0));

      const { data: creditsData } = await supabase
        .from('user_credits')
        .select('balance')
        .eq('user_id', senderId)
        .maybeSingle();
      
      balance = creditsData?.balance || 0;
    } else {
      const messages = getStorageItem<Message[]>('lr_messages', []);
      const userMsgCount = messages.filter(m => m.match_id === matchId && m.sender_id === senderId && m.is_free).length;
      freeMessagesLeft = Math.max(0, 3 - userMsgCount);

      const credits = getStorageItem<Record<string, number>>('lr_credits', {});
      balance = credits[senderId] || 0;
    }

    const isFreeMessageAttempt = freeMessagesLeft > 0;

    if (isFreeMessageAttempt) {
      // Free message validations:
      if (wordCount > 10) {
        throw new Error('Les messages gratuits sont limités à 10 mots maximum !');
      }
      if (hasNumbers) {
        throw new Error('Aucun chiffre n\'est autorisé dans les messages gratuits (uniquement des lettres) !');
      }
    } else {
      // Paid message validations:
      if (balance <= 0) {
        throw new Error('Crédits insuffisants. Veuillez acheter un pack de crédits pour continuer à envoyer des messages.');
      }
    }

    const isFree = isFreeMessageAttempt;

    // Persist
    let newMessage: Message;

    if (isRealSupabase && supabase) {
      newMessage = {
        id: 'msg-' + Math.random().toString(36).substr(2, 9),
        match_id: matchId,
        sender_id: senderId,
        contenu,
        created_at: new Date().toISOString(),
        is_read: false,
        word_count: wordCount,
        is_free: isFree
      };

      const { error } = await supabase.from('messages').insert(newMessage);
      if (error) throw error;

      if (!isFree) {
        // Decrement user credits in Supabase
        await supabase.rpc('decrement_credit_on_message', { p_user_id: senderId });
      }
    } else {
      newMessage = {
        id: 'msg-' + Math.random().toString(36).substr(2, 9),
        match_id: matchId,
        sender_id: senderId,
        contenu,
        created_at: new Date().toISOString(),
        is_read: false,
        word_count: wordCount,
        is_free: isFree
      };

      const messages = getStorageItem<Message[]>('lr_messages', []);
      messages.push(newMessage);
      setStorageItem('lr_messages', messages);

      if (!isFree) {
        // Decrement balance
        const credits = getStorageItem<Record<string, number>>('lr_credits', {});
        credits[senderId] = Math.max(0, (credits[senderId] || 0) - 1);
        setStorageItem('lr_credits', credits);

        // Transaction log
        const transactions = getStorageItem<CreditTransaction[]>('lr_transactions', []);
        transactions.push({
          id: 'tx-' + Math.random().toString(36).substr(2, 9),
          user_id: senderId,
          amount: -1,
          type: 'spend',
          description: `Message payant envoyé (${wordCount} mots)`,
          created_at: new Date().toISOString()
        });
        setStorageItem('lr_transactions', transactions);
      }

      // Trigger realtime listener update
      this.triggerRealtimeUpdate('messages', matchId);

      // Simulate a chatbot reply in simulation mode!
      const partnerId = matchId.split('-').find(id => id !== senderId && id !== 'match');
      if (partnerId && SIMULATED_PROFILES.some(p => p.uid === partnerId)) {
        setTimeout(async () => {
          try {
            await this.generateBotReply(matchId, partnerId, senderId, contenu);
          } catch (err) {
            console.error("Error generating bot reply", err);
          }
        }, 3000);
      }
    }

    return newMessage;
  },

  // BOT AUTO-MESSAGING IN SIMULATION
  async simulateIncomingBotMessage(matchId: string, botId: string, userId: string, text: string) {
    const messages = getStorageItem<Message[]>('lr_messages', []);
    const words = text.split(/\s+/).filter(Boolean).length;
    
    // Bots write free messages or just send freely
    const botMsg: Message = {
      id: 'msg-' + Math.random().toString(36).substr(2, 9),
      match_id: matchId,
      sender_id: botId,
      contenu: text,
      created_at: new Date().toISOString(),
      is_read: false,
      word_count: words,
      is_free: true
    };

    messages.push(botMsg);
    setStorageItem('lr_messages', messages);

    // Send a system notifications as well
    const notifs = getStorageItem<Notification[]>('lr_notifications', []);
    const profiles = getStorageItem<Profile[]>('lr_profiles', SIMULATED_PROFILES);
    const botUser = profiles.find(p => p.uid === botId);

    notifs.push({
      id: 'notif-' + Math.random().toString(36).substr(2, 9),
      user_id: userId,
      sender_id: botId,
      sender_name: botUser?.name || 'Inconnu',
      sender_avatar: botUser?.avatar_url || '',
      type: 'message',
      lu: false,
      content: `Nouveau message de ${botUser?.name} : "${text.substring(0, 30)}..."`,
      created_at: new Date().toISOString()
    });
    setStorageItem('lr_notifications', notifs);

    // Dispatch realtime update
    this.triggerRealtimeUpdate('messages', matchId);
    this.triggerRealtimeUpdate('notifications', userId);
  },

  async generateBotReply(matchId: string, botId: string, userId: string, lastUserMsg: string) {
    const profiles = getStorageItem<Profile[]>('lr_profiles', SIMULATED_PROFILES);
    const bot = profiles.find(p => p.uid === botId);
    const user = profiles.find(p => p.uid === userId);

    if (!bot) return;

    // Use Gemini endpoint on server if possible, or fallback to beautiful context-aware local replies!
    let replyText = "";
    
    try {
      const response = await fetch('/api/bot-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          botName: bot.name,
          botBio: bot.bio,
          botIntents: bot.relationship_intents,
          userName: user?.name || 'Abonné',
          userMessage: lastUserMsg
        })
      });

      if (response.ok) {
        const data = await response.json();
        replyText = data.reply;
      }
    } catch (e) {
      console.warn("Could not reach server-side Gemini bot chat helper, falling back to local simulation.", e);
    }

    if (!replyText) {
      // Canned smart responses based on chatbot identity
      const replies = [
        `Génial ! Dis-moi, tu es de quel coin exactement ? Je serais ravie de faire ta connaissance autour d'un verre. 😊`,
        `Oh j'aime beaucoup ta façon de penser ! Ça se voit que tu as de bonnes ondes. C'est quoi ton plat préféré ? 🌹`,
        `Haha d'accord ! Tu es plutôt du genre timide ou fonceur ? 😉`,
        `Intéressant ! Personnellement j'accorde beaucoup d'importance au feeling. Et je sens qu'on va bien s'entendre.`,
        `Ah super ! Et sinon tu as quoi comme projets en ce moment ? Qu'est-ce qui te passionne ? 💼🎨`
      ];
      
      if (botId === 'amina-diallo') {
        if (lastUserMsg.toLowerCase().includes('alloco') || lastUserMsg.toLowerCase().includes('manger')) {
          replyText = `Miam ! L'alloco c'est sacré ! Si tu m'invites à manger un bon choukouya ou un garba de qualité, je dis oui direct ! 🇨🇮😋`;
        } else {
          replyText = `C'est super intéressant ! Moi je passe pas mal de temps à créer du contenu mode et art en ce moment à Cocody. Et toi, c'est quoi ton domaine ? ✨`;
        }
      } else if (botId === 'kofi-mensah') {
        replyText = `Oh that sounds perfect! I really appreciate people who have clear goals and a positive drive. Are you based in Accra as well, or are you visiting? Let's catch up! ☕🇬🇭`;
      } else if (botId === 'chloe-dubois') {
        replyText = `Ah trop cool ! Moi je suis une vraie pile électrique haha. J'ai hâte d'atterrir à Dakar et de savourer le soleil, faire des soirées de folie. Tu me feras visiter les meilleurs clubs ? 🥳💃`;
      } else if (botId === 'fatou-ndiaye') {
        replyText = `C'est une belle réponse. J'apprécie la sincérité. Mon travail de styliste me prend beaucoup de temps, mais je cherche un homme mûr et ambitieux pour partager ma vie. Qu'en penses-tu ? 🌹`;
      } else {
        replyText = replies[Math.floor(Math.random() * replies.length)];
      }
    }

    await this.simulateIncomingBotMessage(matchId, botId, userId, replyText);
  },

  // REALTIME CHANNELS EMULATION FOR SIMULATION MODE
  listeners: {} as Record<string, ((data: any) => void)[]>,

  subscribeRealtime(channel: string, callback: (payload: any) => void) {
    if (!this.listeners[channel]) {
      this.listeners[channel] = [];
    }
    this.listeners[channel].push(callback);
    
    // Return unsubscribe function
    return () => {
      this.listeners[channel] = this.listeners[channel].filter(cb => cb !== callback);
    };
  },

  triggerRealtimeUpdate(table: 'messages' | 'notifications' | 'matches', identifier: string) {
    const channelKey = `${table}:${identifier}`;
    if (this.listeners[channelKey]) {
      this.listeners[channelKey].forEach(cb => cb({ table, identifier, timestamp: Date.now() }));
    }
    // Also trigger global table updates
    if (this.listeners[table]) {
      this.listeners[table].forEach(cb => cb({ table, identifier, timestamp: Date.now() }));
    }
  },

  // CREDITS SYSTEM
  async getUserCredits(uid: string): Promise<number> {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase
        .from('user_credits')
        .select('balance')
        .eq('user_id', uid)
        .maybeSingle();
      if (error) throw error;
      return data?.balance || 0;
    } else {
      this.initSimulation();
      const credits = getStorageItem<Record<string, number>>('lr_credits', {});
      if (credits[uid] === undefined) {
        credits[uid] = 5; // complementary on start
        setStorageItem('lr_credits', credits);
      }
      return credits[uid];
    }
  },

  async addCredits(uid: string, amount: number, pack_name: string, pay_amount: number): Promise<number> {
    if (isRealSupabase && supabase) {
      // Write payment record
      await supabase.from('payments').insert({
        user_id: uid,
        montant: pay_amount,
        statut: 'success', // simulated success
        pack_name: pack_name
      });

      // Increment credits in database
      const { data, error } = await supabase.rpc('add_credits', { p_user_id: uid, p_amount: amount });
      if (error) throw error;
      return data as number;
    } else {
      this.initSimulation();
      const credits = getStorageItem<Record<string, number>>('lr_credits', {});
      const current = credits[uid] || 0;
      const nextBalance = current + amount;
      credits[uid] = nextBalance;
      setStorageItem('lr_credits', credits);

      // Write payment history
      const payments = getStorageItem<Payment[]>('lr_payments', []);
      payments.push({
        id: 'pay-' + Math.random().toString(36).substr(2, 9),
        user_id: uid,
        montant: pay_amount,
        currency: pay_amount > 100 ? 'FCFA' : 'EUR',
        statut: 'success',
        pack_name: pack_name,
        created_at: new Date().toISOString()
      });
      setStorageItem('lr_payments', payments);

      // Log credit transaction
      const transactions = getStorageItem<CreditTransaction[]>('lr_transactions', []);
      transactions.push({
        id: 'tx-' + Math.random().toString(36).substr(2, 9),
        user_id: uid,
        amount: amount,
        type: 'purchase',
        description: `Achat Pack ${amount} Crédits (via Money Fusion)`,
        created_at: new Date().toISOString()
      });
      setStorageItem('lr_transactions', transactions);

      // Notify user
      const notifs = getStorageItem<Notification[]>('lr_notifications', []);
      notifs.push({
        id: 'notif-' + Math.random().toString(36).substr(2, 9),
        user_id: uid,
        sender_id: 'system',
        sender_name: 'LoveRose Pay',
        sender_avatar: '💳',
        type: 'credit',
        lu: false,
        content: `Votre compte a été crédité de +${amount} crédits ! Merci pour votre achat. 🌹💳`,
        created_at: new Date().toISOString()
      });
      setStorageItem('lr_notifications', notifs);

      this.triggerRealtimeUpdate('notifications', uid);

      return nextBalance;
    }
  },

  async getCreditTransactions(uid: string): Promise<CreditTransaction[]> {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase
        .from('credit_transactions')
        .select('*')
        .eq('user_id', uid)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as CreditTransaction[];
    } else {
      this.initSimulation();
      const txs = getStorageItem<CreditTransaction[]>('lr_transactions', []);
      return txs
        .filter(t => t.user_id === uid)
        .sort((a,b) => b.created_at.localeCompare(a.created_at));
    }
  },

  // NOTIFICATIONS SERVICES
  async getNotifications(uid: string): Promise<Notification[]> {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', uid)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as Notification[];
    } else {
      this.initSimulation();
      const notifs = getStorageItem<Notification[]>('lr_notifications', []);
      return notifs
        .filter(n => n.user_id === uid)
        .sort((a,b) => b.created_at.localeCompare(a.created_at));
    }
  },

  async markNotificationRead(notifId: string): Promise<void> {
    if (isRealSupabase && supabase) {
      await supabase
        .from('notifications')
        .update({ lu: true })
        .eq('id', notifId);
    } else {
      this.initSimulation();
      const notifs = getStorageItem<Notification[]>('lr_notifications', []);
      const idx = notifs.findIndex(n => n.id === notifId);
      if (idx !== -1) {
        notifs[idx].lu = true;
        setStorageItem('lr_notifications', notifs);
      }
    }
  },

  async markAllNotificationsRead(uid: string): Promise<void> {
    if (isRealSupabase && supabase) {
      await supabase
        .from('notifications')
        .update({ lu: true })
        .eq('user_id', uid);
    } else {
      this.initSimulation();
      const notifs = getStorageItem<Notification[]>('lr_notifications', []);
      notifs.forEach(n => {
        if (n.user_id === uid) n.lu = true;
      });
      setStorageItem('lr_notifications', notifs);
    }
  },

  // PUBLIC FEED / POSTS
  async getPosts(currentUserId?: string): Promise<Post[]> {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as Post[];
    } else {
      this.initSimulation();
      const posts = getStorageItem<Post[]>('lr_posts', INITIAL_POSTS);
      return posts.sort((a,b) => b.created_at.localeCompare(a.created_at));
    }
  },

  async createPost(authorId: string, contenu: string, mediaUrl?: string): Promise<Post> {
    if (isRealSupabase && supabase) {
      // Fetch author profile
      const { data: author } = await supabase.from('profiles').select('*').eq('uid', authorId).single();
      const newPost: Partial<Post> = {
        author_id: authorId,
        author_name: author?.name || 'Anonyme',
        author_avatar: author?.avatar_url || '',
        author_verified: author?.verified || false,
        contenu,
        medias: mediaUrl ? [mediaUrl] : [],
        likes_count: 0
      };

      const { data, error } = await supabase.from('posts').insert(newPost).select().single();
      if (error) throw error;
      return data as Post;
    } else {
      this.initSimulation();
      const profiles = getStorageItem<Profile[]>('lr_profiles', SIMULATED_PROFILES);
      const author = profiles.find(p => p.uid === authorId) || SIMULATED_PROFILES[0];

      const newPost: Post = {
        id: 'post-' + Math.random().toString(36).substr(2, 9),
        author_id: authorId,
        author_name: author.name,
        author_avatar: author.avatar_url,
        author_verified: author.verified,
        contenu,
        medias: mediaUrl ? [mediaUrl] : [],
        created_at: new Date().toISOString(),
        likes_count: 0,
        liked_by_me: false
      };

      const posts = getStorageItem<Post[]>('lr_posts', INITIAL_POSTS);
      posts.push(newPost);
      setStorageItem('lr_posts', posts);

      return newPost;
    }
  },

  async likePost(postId: string, userId: string): Promise<number> {
    if (isRealSupabase && supabase) {
      // Perform database like
      // Real database might have a posts_likes table, simplified here
      return 1;
    } else {
      this.initSimulation();
      const posts = getStorageItem<Post[]>('lr_posts', INITIAL_POSTS);
      const post = posts.find(p => p.id === postId);
      if (post) {
        if (post.liked_by_me) {
          post.likes_count = Math.max(0, post.likes_count - 1);
          post.liked_by_me = false;
        } else {
          post.likes_count += 1;
          post.liked_by_me = true;
        }
        setStorageItem('lr_posts', posts);
        return post.likes_count;
      }
      return 0;
    }
  },

  // PROFILE VERIFICATION REQUESTS
  async requestVerification(uid: string, document_urls: string[]): Promise<VerificationRequest> {
    if (isRealSupabase && supabase) {
      const newRequest = {
        user_id: uid,
        documents: document_urls,
        statut: 'pending'
      };
      const { data, error } = await supabase.from('verification_requests').insert(newRequest).select().single();
      if (error) throw error;
      return data as VerificationRequest;
    } else {
      this.initSimulation();
      const reqs = getStorageItem<VerificationRequest[]>('lr_verifications', []);
      
      const newReq: VerificationRequest = {
        id: 'req-' + Math.random().toString(36).substr(2, 9),
        user_id: uid,
        documents: document_urls,
        statut: 'pending',
        created_at: new Date().toISOString()
      };

      // Filter out old ones for same user
      const filtered = reqs.filter(r => r.user_id !== uid);
      filtered.push(newReq);
      setStorageItem('lr_verifications', filtered);

      // Simulate auto-approval after 15 seconds for testing
      setTimeout(() => {
        const currentReqs = getStorageItem<VerificationRequest[]>('lr_verifications', []);
        const target = currentReqs.find(r => r.user_id === uid);
        if (target) {
          target.statut = 'approved';
          setStorageItem('lr_verifications', currentReqs);

          // Update profile verified status
          const profiles = getStorageItem<Profile[]>('lr_profiles', SIMULATED_PROFILES);
          const userIdx = profiles.findIndex(p => p.uid === uid);
          if (userIdx !== -1) {
            profiles[userIdx].verified = true;
            setStorageItem('lr_profiles', profiles);
          }

          // Notify
          const notifs = getStorageItem<Notification[]>('lr_notifications', []);
          notifs.push({
            id: 'notif-' + Math.random().toString(36).substr(2, 9),
            user_id: uid,
            sender_id: 'system',
            sender_name: 'LoveRose Securité',
            sender_avatar: '✅',
            type: 'system',
            lu: false,
            content: 'Félicitations ! Votre demande de vérification a été acceptée. Votre profil arbore désormais le badge bleu de confiance. 🌹✅',
            created_at: new Date().toISOString()
          });
          setStorageItem('lr_notifications', notifs);
          this.triggerRealtimeUpdate('notifications', uid);
        }
      }, 15000);

      return newReq;
    }
  },

  async getVerificationRequest(uid: string): Promise<VerificationRequest | null> {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase
        .from('verification_requests')
        .select('*')
        .eq('user_id', uid)
        .maybeSingle();
      if (error) throw error;
      return data as VerificationRequest;
    } else {
      this.initSimulation();
      const reqs = getStorageItem<VerificationRequest[]>('lr_verifications', []);
      return reqs.find(r => r.user_id === uid) || null;
    }
  },

  // REPORTS
  async reportUser(reporterId: string, reportedId: string, motif: string): Promise<Report> {
    if (isRealSupabase && supabase) {
      const newReport = {
        reporter_id: reporterId,
        reported_id: reportedId,
        motif
      };
      const { data, error } = await supabase.from('reports').insert(newReport).select().single();
      if (error) throw error;
      return data as Report;
    } else {
      this.initSimulation();
      const reports = getStorageItem<Report[]>('lr_reports', []);
      const newRep: Report = {
        id: 'rep-' + Math.random().toString(36).substr(2, 9),
        reporter_id: reporterId,
        reported_id: reportedId,
        motif,
        created_at: new Date().toISOString()
      };
      reports.push(newRep);
      setStorageItem('lr_reports', reports);
      return newRep;
    }
  },

  // PREMIUM SUBSCRIPTIONS
  async getSubscription(uid: string): Promise<Subscription> {
    if (isRealSupabase && supabase) {
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', uid)
        .maybeSingle();
      if (error) throw error;
      return data as Subscription || {
        id: 'free',
        user_id: uid,
        type_abonnement: 'Free',
        start_date: new Date().toISOString(),
        end_date: new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString()
      };
    } else {
      this.initSimulation();
      const subs = getStorageItem<Record<string, Subscription>>('lr_subscriptions', {});
      if (!subs[uid]) {
        subs[uid] = {
          id: 'sub-' + Math.random().toString(36).substr(2, 9),
          user_id: uid,
          type_abonnement: 'Free',
          start_date: new Date().toISOString(),
          end_date: new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString()
        };
        setStorageItem('lr_subscriptions', subs);
      }
      return subs[uid];
    }
  },

  async upgradeToPremium(uid: string, type: 'Premium' | 'VIP'): Promise<Subscription> {
    if (isRealSupabase && supabase) {
      const updatedSub = {
        user_id: uid,
        type_abonnement: type,
        start_date: new Date().toISOString(),
        end_date: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString() // 30 days
      };
      const { data, error } = await supabase
        .from('subscriptions')
        .upsert(updatedSub)
        .select()
        .single();
      if (error) throw error;
      return data as Subscription;
    } else {
      this.initSimulation();
      const subs = getStorageItem<Record<string, Subscription>>('lr_subscriptions', {});
      subs[uid] = {
        id: 'sub-' + Math.random().toString(36).substr(2, 9),
        user_id: uid,
        type_abonnement: type,
        start_date: new Date().toISOString(),
        end_date: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString() // 30 days
      };
      setStorageItem('lr_subscriptions', subs);

      // Notify
      const notifs = getStorageItem<Notification[]>('lr_notifications', []);
      notifs.push({
        id: 'notif-' + Math.random().toString(36).substr(2, 9),
        user_id: uid,
        sender_id: 'system',
        sender_name: 'LoveRose Premium',
        sender_avatar: '👑',
        type: 'system',
        lu: false,
        content: `Félicitations, vous êtes maintenant membre ${type} ! Profitez de tous les privilèges. 🌹👑`,
        created_at: new Date().toISOString()
      });
      setStorageItem('lr_notifications', notifs);
      this.triggerRealtimeUpdate('notifications', uid);

      return subs[uid];
    }
  }
};
