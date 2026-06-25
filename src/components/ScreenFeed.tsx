import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  Image, 
  Send, 
  CheckCircle, 
  Sparkles,
  User,
  Plus
} from 'lucide-react';
import { Profile, Post } from '../types';
import { dbService } from '../services/db';

interface ScreenFeedProps {
  currentUser: Profile;
}

export default function ScreenFeed({ currentUser }: ScreenFeedProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPostText, setNewPostText] = useState('');
  const [newPostImage, setNewPostImage] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCreator, setShowCreator] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const list = await dbService.getPosts();
      setPosts(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostText.trim()) return;

    setSubmitting(true);
    try {
      const added = await dbService.createPost(
        currentUser.uid, 
        newPostText, 
        newPostImage.trim() || undefined
      );
      setPosts(prev => [added, ...prev]);
      setNewPostText('');
      setNewPostImage('');
      setShowCreator(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLikePost = async (postId: string) => {
    try {
      const nextCount = await dbService.likePost(postId, currentUser.uid);
      
      // Update local state
      setPosts(prev => prev.map(p => {
        if (p.id === postId) {
          const liked = !p.liked_by_me;
          return {
            ...p,
            liked_by_me: liked,
            likes_count: liked ? p.likes_count + 1 : Math.max(0, p.likes_count - 1)
          };
        }
        return p;
      }));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 pb-20 overflow-y-auto no-scrollbar" id="feed-container">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 px-4 py-3 flex items-center justify-between shadow-xs sticky top-0 z-10">
        <div className="flex items-center space-x-1">
          <Sparkles className="h-4 w-4 text-rose-500 animate-pulse" />
          <h1 className="font-display text-lg font-bold text-slate-800">Fil d'Actualités</h1>
        </div>
        
        <button
          onClick={() => setShowCreator(!showCreator)}
          className="flex items-center space-x-1 px-3 py-1.5 bg-rose-500 hover:bg-rose-600 text-white rounded-full text-xs font-semibold tracking-wide transition shadow-sm"
        >
          <Plus className="h-4 w-4" />
          <span>Partager</span>
        </button>
      </div>

      {/* Expandable Post Creator Panel */}
      {showCreator && (
        <form onSubmit={handleCreatePost} className="bg-white p-4 border-b border-slate-100 space-y-3 shadow-md animate-fade-in" id="feed-creator">
          <div className="flex space-x-3">
            <div className="h-9 w-9 rounded-full overflow-hidden border border-slate-100 bg-slate-100">
              <img src={currentUser.avatar_url} alt={currentUser.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <textarea
              className="flex-1 border-0 resize-none py-1 focus:ring-0 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-hidden"
              rows={3}
              placeholder="Qu'avez-vous en tête aujourd'hui ? Partagez vos vibrations avec LoveRose..."
              value={newPostText}
              onChange={(e) => setNewPostText(e.target.value)}
              required
            />
          </div>

          <div className="border-t border-slate-50 pt-3 flex flex-col space-y-2">
            <div className="flex items-center space-x-2 px-3 py-1.5 bg-slate-50 rounded-xl">
              <Image className="h-4 w-4 text-rose-500" />
              <input
                type="url"
                placeholder="URL d'une image (optionnel)..."
                className="bg-transparent border-0 flex-1 text-[11px] focus:outline-hidden text-slate-600"
                value={newPostImage}
                onChange={(e) => setNewPostImage(e.target.value)}
              />
            </div>

            {newPostImage.trim() && (
              <div className="h-24 w-full rounded-xl overflow-hidden border border-slate-100 bg-slate-50 relative">
                <img src={newPostImage} alt="Prévisualisation" className="h-full w-full object-cover" />
                <button 
                  type="button" 
                  onClick={() => setNewPostImage('')}
                  className="absolute top-1.5 right-1.5 h-5 w-5 bg-black/60 hover:bg-black text-white text-[10px] rounded-full flex items-center justify-center transition"
                >
                  ✕
                </button>
              </div>
            )}

            <div className="flex justify-end space-x-2 pt-1">
              <button
                type="button"
                onClick={() => setShowCreator(false)}
                className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-200 transition"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={submitting || !newPostText.trim()}
                className="px-4 py-1.5 bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-white rounded-lg text-xs font-semibold flex items-center space-x-1 transition"
              >
                <span>Publier</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Main Stream list */}
      <div className="p-4 max-w-md mx-auto w-full space-y-4">
        {loading ? (
          <div className="text-center py-12">
            <div className="h-6 w-6 border-2 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            <p className="text-xs text-slate-500">Chargement du fil public...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
            <h3 className="font-display font-bold text-slate-800 text-sm">Rien à afficher</h3>
            <p className="text-xs text-slate-400 mt-1">Soyez le premier à publier un message sur LoveRose !</p>
          </div>
        ) : (
          posts.map((post) => (
            <div key={post.id} className="bg-white rounded-3xl border border-slate-100 shadow-xs hover:shadow-md transition overflow-hidden">
              {/* Post Header */}
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 rounded-full overflow-hidden border border-slate-100 bg-slate-100">
                    <img src={post.author_avatar} alt={post.author_name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-1">
                      <span className="font-display font-bold text-xs text-slate-800">{post.author_name}</span>
                      {post.author_verified && (
                        <CheckCircle className="h-3.5 w-3.5 text-sky-500 fill-sky-100" />
                      )}
                    </div>
                    <span className="text-[9px] text-slate-400">
                      {new Date(post.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              </div>

              {/* Post Text */}
              <div className="px-4 pb-3">
                <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">{post.contenu}</p>
              </div>

              {/* Post Media if exists */}
              {post.medias && post.medias.length > 0 && post.medias[0] && (
                <div className="w-full h-64 bg-slate-50 overflow-hidden border-y border-slate-50">
                  <img src={post.medias[0]} alt="Illustration" className="w-full h-full object-cover" />
                </div>
              )}

              {/* Post Actions */}
              <div className="px-4 py-3 bg-slate-50/50 border-t border-slate-50 flex items-center justify-between text-slate-400 text-xs">
                <button
                  onClick={() => handleLikePost(post.id)}
                  className={`flex items-center space-x-1.5 transition ${post.liked_by_me ? 'text-rose-500 font-bold' : 'hover:text-rose-500'}`}
                >
                  <Heart className={`h-4 w-4 ${post.liked_by_me ? 'fill-rose-500 text-rose-500' : ''}`} />
                  <span>{post.likes_count}</span>
                </button>

                <button 
                  onClick={() => alert("Commentaires bientôt actifs sur LoveRose public !")}
                  className="flex items-center space-x-1.5 hover:text-slate-600 transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Commenter</span>
                </button>

                <button
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.origin);
                    alert("Lien de publication LoveRose copié dans le presse-papier !");
                  }}
                  className="flex items-center space-x-1.5 hover:text-slate-600 transition"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Partager</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
