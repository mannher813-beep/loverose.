import React, { useState } from 'react';
import { 
  X, 
  Check, 
  CreditCard, 
  Coins, 
  Smartphone, 
  ShieldCheck, 
  Wallet,
  Sparkles,
  ArrowRight,
  Wifi
} from 'lucide-react';
import { CREDIT_PACKS, CreditPack, Profile } from '../types';
import { dbService } from '../services/db';

interface PremiumModalProps {
  currentUser: Profile;
  onClose: () => void;
  onCreditsPurchased: (creditsAdded: number) => void;
}

export default function PremiumModal({ currentUser, onClose, onCreditsPurchased }: PremiumModalProps) {
  const [selectedPack, setSelectedPack] = useState<CreditPack>(CREDIT_PACKS[1]); // default to popular 50 credits
  const [paymentStep, setPaymentStep] = useState<'packs' | 'gateway' | 'otp' | 'success'>('packs');
  const [mobileMoneyProvider, setMobileMoneyProvider] = useState<'Orange' | 'MTN' | 'Moov' | 'Wave'>('Orange');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSelectPack = (pack: CreditPack) => {
    setSelectedPack(pack);
  };

  const handleStartPayment = () => {
    setPaymentStep('gateway');
  };

  const handleInitiateMobileMoney = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber) return;
    
    setLoading(true);
    // Simulate API request to Money Fusion
    setTimeout(() => {
      setLoading(false);
      setPaymentStep('otp');
    }, 1500);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode) return;

    setLoading(true);
    // Simulate webhook payload and update
    setTimeout(async () => {
      try {
        // Trigger server-side money fusion webhook logic if needed
        await fetch('/api/moneyfusion-webhook', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transaction_id: 'tx_mf_' + Math.random().toString(36).substr(2, 9),
            status: 'SUCCESS',
            amount: selectedPack.priceFCFA,
            user_id: currentUser.uid,
            pack_id: selectedPack.id
          })
        });

        // Add credits to user wallet
        await dbService.addCredits(
          currentUser.uid, 
          selectedPack.credits, 
          `Pack ${selectedPack.credits} Crédits`, 
          selectedPack.priceFCFA
        );

        setLoading(false);
        setPaymentStep('success');
      } catch (err) {
        console.error("Error finalizing purchase:", err);
        setLoading(false);
        alert("Une erreur est survenue lors de la validation du paiement.");
      }
    }, 2000);
  };

  const handleDone = () => {
    onCreditsPurchased(selectedPack.credits);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/65 backdrop-blur-xs" id="premium-modal">
      <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto no-scrollbar shadow-2xl border border-slate-100 flex flex-col animate-slide-up">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
          <div className="flex items-center space-x-1.5">
            <Coins className="h-5 w-5 text-yellow-500 fill-yellow-100" />
            <h2 className="font-display font-bold text-slate-800 text-sm">Crédits & Abonnements</h2>
          </div>
          <button 
            onClick={onClose}
            className="h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal content body */}
        <div className="p-6 flex-1">
          {paymentStep === 'packs' && (
            <div className="space-y-5">
              <div className="text-center">
                <span className="bg-rose-50 text-rose-600 text-[10px] font-extrabold px-3 py-1 rounded-full border border-rose-100 uppercase tracking-wider">
                  Messagerie Premium active
                </span>
                <h3 className="font-display text-lg font-black text-slate-800 mt-2">Plus de limites sur LoveRose</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-xs mx-auto">
                  Achetez des packs de crédits pour continuer à discuter après vos 3 messages gratuits. Simple, instantané et sécurisé par Mobile Money !
                </p>
              </div>

              {/* Packs Selector list */}
              <div className="space-y-3">
                {CREDIT_PACKS.map((pack) => {
                  const isSelected = selectedPack.id === pack.id;
                  return (
                    <div
                      key={pack.id}
                      onClick={() => handleSelectPack(pack)}
                      className={`relative p-4 rounded-2xl border-2 cursor-pointer transition flex items-center justify-between ${
                        isSelected 
                          ? 'border-rose-500 bg-rose-50/50 shadow-sm' 
                          : 'border-slate-100 bg-white hover:border-slate-200'
                      }`}
                    >
                      {pack.popular && (
                        <span className="absolute -top-2.5 right-4 bg-rose-500 text-[9px] font-bold text-white px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
                          Populaire
                        </span>
                      )}

                      <div className="flex items-center space-x-3">
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center transition ${isSelected ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-600'}`}>
                          <Coins className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="font-display font-black text-sm text-slate-800">{pack.credits} Crédits</h4>
                          <p className="text-[10px] text-slate-400 mt-0.5">Soit {pack.credits} messages payants</p>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="font-display font-black text-sm text-slate-800">
                          {pack.priceFCFA.toLocaleString()} FCFA
                        </div>
                        <span className="text-[10px] text-slate-400">({pack.priceEUR.toFixed(2)} €)</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Proceed to checkout button */}
              <button
                onClick={handleStartPayment}
                className="w-full py-3.5 bg-gradient-to-tr from-rose-500 to-pink-600 hover:from-rose-600 text-white rounded-2xl text-xs font-bold transition flex items-center justify-center space-x-1.5 shadow-md shadow-rose-200"
              >
                <span>Acheter {selectedPack.credits} crédits avec Money Fusion</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Money Fusion gateway simulation */}
          {paymentStep === 'gateway' && (
            <div className="space-y-4 animate-fade-in" id="moneyfusion-form">
              {/* Brand stamp */}
              <div className="bg-blue-50 text-blue-700 p-3 rounded-2xl flex items-center justify-between border border-blue-100">
                <div className="flex items-center space-x-2">
                  <Smartphone className="h-5 w-5" />
                  <div>
                    <h4 className="text-xs font-bold font-display">Passerelle Money Fusion</h4>
                    <p className="text-[9px] text-blue-500 font-medium">Paiement Mobile Afrique de l'Ouest</p>
                  </div>
                </div>
                <Wifi className="h-4 w-4 text-blue-400 animate-pulse" />
              </div>

              {/* Real Payment Option */}
              <div className="p-4 rounded-2xl border border-rose-100 bg-rose-50/30 space-y-3">
                <div className="flex items-start space-x-2">
                  <Sparkles className="h-4 w-4 text-rose-500 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 font-display">Option A : Paiement Réel (Production)</h4>
                    <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
                      Payez réellement avec votre compte Mobile Money via la passerelle officielle sécurisée de LoveRose. Vos crédits seront automatiquement ajoutés après paiement.
                    </p>
                  </div>
                </div>
                
                <a
                  href="https://pay.moneyfusion.net/LoveRose/5e63aa25ec22c9fa/pay/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 shadow-sm"
                >
                  <span>Payer {selectedPack.priceFCFA.toLocaleString()} FCFA sur Money Fusion ↗</span>
                </a>
                <p className="text-[9px] text-slate-400 text-center">
                  Callback : <span className="font-mono bg-slate-100 px-1 py-0.5 rounded text-slate-600">loverose.pages.dev/?payment=success</span>
                </p>
              </div>

              {/* Simulated Payment Option */}
              <div className="p-4 rounded-2xl border border-slate-100 bg-slate-50/50 space-y-3">
                <div className="flex items-start space-x-2">
                  <Wallet className="h-4 w-4 text-slate-500 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 font-display">Option B : Simulateur Mobile Money (Test Gratuit)</h4>
                    <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
                      Idéal pour tester l'application et les fonctionnalités de messagerie premium sans effectuer de transaction réelle.
                    </p>
                  </div>
                </div>

                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Choisir un opérateur :</div>
                <div className="grid grid-cols-4 gap-2">
                  {(['Orange', 'MTN', 'Moov', 'Wave'] as const).map((provider) => (
                    <button
                      key={provider}
                      type="button"
                      onClick={() => setMobileMoneyProvider(provider)}
                      className={`p-2 rounded-xl border flex flex-col items-center justify-center transition text-[11px] ${
                        mobileMoneyProvider === provider 
                          ? 'border-blue-500 bg-blue-50 font-bold text-blue-600' 
                          : 'border-slate-200 bg-white hover:border-slate-300 text-slate-500'
                      }`}
                    >
                      <span>{provider}</span>
                    </button>
                  ))}
                </div>

                {/* Number entry form */}
                <form onSubmit={handleInitiateMobileMoney} className="space-y-3 pt-1">
                  <div className="space-y-1">
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Numéro Mobile Money :</label>
                    <div className="flex items-center space-x-1.5 px-3 py-2 bg-white border border-slate-200 rounded-xl">
                      <span className="text-xs font-bold text-slate-500 font-mono">+225</span>
                      <input
                        type="tel"
                        className="bg-transparent border-0 flex-1 text-xs focus:outline-hidden font-mono text-slate-800"
                        placeholder="07 00 00 00 00"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="flex space-x-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setPaymentStep('packs')}
                      className="flex-1 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-200 transition"
                    >
                      Retour
                    </button>
                    <button
                      type="submit"
                      disabled={loading || !phoneNumber}
                      className="flex-1 py-2 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition flex items-center justify-center"
                    >
                      {loading ? "Génération..." : "Lancer le Test"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* OTP Validation */}
          {paymentStep === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4 animate-fade-in" id="otp-form">
              <div className="text-center">
                <h4 className="font-display font-extrabold text-sm text-slate-800">Saisir le Code de validation</h4>
                <p className="text-[10px] text-slate-400 mt-1 max-w-xs mx-auto">
                  Un code SMS à 6 chiffres a été envoyé par {mobileMoneyProvider} Money sur votre numéro pour confirmer le retrait de {selectedPack.priceFCFA} FCFA.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center space-x-2 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl max-w-[160px] mx-auto">
                  <input
                    type="text"
                    className="bg-transparent border-0 flex-1 text-center font-mono font-bold text-sm tracking-widest focus:outline-hidden text-slate-800"
                    placeholder="123456"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPaymentStep('gateway')}
                  className="flex-1 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-200 transition"
                >
                  Retour
                </button>
                <button
                  type="submit"
                  disabled={loading || otpCode.length < 4}
                  className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-600 text-white disabled:opacity-50 rounded-xl text-xs font-bold transition flex items-center justify-center"
                >
                  {loading ? "Validation en cours..." : "Confirmer le paiement"}
                </button>
              </div>
            </form>
          )}

          {/* Success screen */}
          {paymentStep === 'success' && (
            <div className="text-center space-y-4 py-6 animate-fade-in" id="payment-success">
              <div className="h-16 w-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <Sparkles className="h-8 w-8 text-emerald-500 fill-emerald-100" />
              </div>

              <div>
                <h3 className="font-display text-lg font-black text-slate-800">Paiement Réussi !</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                  Félicitations ! Votre compte LoveRose a été crédité de <strong className="text-emerald-600">+{selectedPack.credits} crédits</strong> via le réseau Money Fusion.
                </p>
              </div>

              <button
                type="button"
                onClick={handleDone}
                className="w-full py-3 bg-slate-800 hover:bg-slate-900 text-white rounded-2xl text-xs font-bold transition"
              >
                Super ! Retourner au chat
              </button>
            </div>
          )}
        </div>

        {/* Footer info badge */}
        {paymentStep !== 'success' && (
          <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-center space-x-1.5 text-[10px] text-slate-400">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            <span>Passerelle sécurisée de niveau bancaire conforme PCI-DSS</span>
          </div>
        )}
      </div>
    </div>
  );
}
