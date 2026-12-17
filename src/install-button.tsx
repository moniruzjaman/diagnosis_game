import { useEffect, useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

function isStandalone(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches
    || (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
}

export function InstallButton() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    setInstalled(isStandalone());

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
      setShowHelp(false);
    };
    const onDisplayModeChange = () => {
      if (isStandalone()) setInstalled(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    const displayMode = window.matchMedia('(display-mode: standalone)');
    displayMode.addEventListener?.('change', onDisplayModeChange);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
      displayMode.removeEventListener?.('change', onDisplayModeChange);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) {
      setShowHelp((open) => !open);
      return;
    }

    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') setInstalled(true);
    setInstallPrompt(null);
  };

  if (installed) return null;

  return (
    <div className="fixed bottom-5 left-5 z-[150]">
      {showHelp && (
        <div
          id="install-help"
          role="dialog"
          aria-label="অ্যাপ ইনস্টল করার নির্দেশনা"
          className="mb-3 w-[min( calc(100vw - 2.5rem), 21rem)] rounded-2xl border border-emerald-200 bg-white p-4 text-sm text-slate-800 shadow-2xl"
        >
          <div className="mb-2 flex items-center justify-between gap-3">
            <strong className="text-base text-emerald-900">হোম স্ক্রিনে যুক্ত করুন</strong>
            <button
              type="button"
              onClick={() => setShowHelp(false)}
              className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              aria-label="বন্ধ করুন"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mb-2">Android (Chrome): উপরের ⋮ মেনু থেকে “Install app” বা “Add to Home screen” নির্বাচন করুন।</p>
          <p>iPhone/iPad (Safari): Share বোতাম চাপুন, তারপর “Add to Home Screen” নির্বাচন করুন।</p>
          <p className="mt-2 text-xs text-slate-500">ইনস্টল অপশন ব্রাউজার ও ডিভাইস অনুযায়ী ভিন্ন হতে পারে।</p>
        </div>
      )}
      <button
        type="button"
        onClick={handleInstall}
        aria-expanded={showHelp}
        aria-controls="install-help"
        className="flex items-center gap-2 rounded-full border-2 border-emerald-200 bg-emerald-700 px-4 py-3 font-black text-white shadow-[0_8px_28px_rgba(6,95,70,0.3)] transition hover:bg-emerald-800 active:scale-95"
      >
        {installPrompt ? <Download className="h-5 w-5" /> : <Smartphone className="h-5 w-5" />}
        <span>অ্যাপ ইনস্টল</span>
      </button>
    </div>
  );
}
