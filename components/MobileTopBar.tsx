import React from 'react';

interface MobileTopBarProps {
  userName: string;
  onOpenProfile: () => void;
  /** Profil dairesi yerine gösterilecek eylem (ör. düellodan çıkış) */
  action?: React.ReactNode;
}

/** Mobil sayfaların ortak üst satırı: ayrı bir bar değil, sayfanın parçası. */
const MobileTopBar: React.FC<MobileTopBarProps> = ({ userName, onOpenProfile, action }) => (
  <div className="md:hidden max-w-4xl mx-auto px-4 sm:px-6 pt-[calc(env(safe-area-inset-top)+1rem)] flex items-center justify-between">
    <span className="font-logo font-semibold text-2xl text-slate-900 dark:text-white">Wordingo</span>
    {action ?? (
      <button
        type="button"
        onClick={onOpenProfile}
        aria-label="Profil ve ayarlar"
        className="w-11 h-11 rounded-full bg-blue-600 text-white font-display text-lg font-extrabold flex items-center justify-center ring-4 ring-blue-600/15 active:scale-95"
      >
        {userName.charAt(0).toLocaleUpperCase('tr-TR') || 'W'}
      </button>
    )}
  </div>
);

export default MobileTopBar;
