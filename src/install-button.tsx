import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface InstallCapableNavigator extends Navigator {
  install?: () => Promise<void>;
}

function isStandalone(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches
    || (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
}

export function InstallButton() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [nativeInstallAvailable, setNativeInstallAvailable] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    setInstalled(isStandalone());
    setNativeInstallAvailable(typeof (navigator as InstallCapableNavigator).install === 'function');

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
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
    if (installing) return;
    setInstalling(true);

    try {
      const install = (navigator as InstallCapableNavigator).install;
      if (typeof install === 'function') {
        await install.call(navigator);
        setInstalled(true);
        return;
      }

      const promptEvent = installPrompt;
      if (!promptEvent) return;

      // The browser prompt event is single-use; clear it before awaiting the choice.
      setInstallPrompt(null);
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === 'accepted') setInstalled(true);
    } finally {
      setInstalling(false);
    }
  };

  // Never render a fake install button or an instruction panel when the browser
  // has not made a native installation action available.
  if (installed || (!nativeInstallAvailable && !installPrompt)) return null;

  return (
    <div className="floating-chrome fixed bottom-5 left-5 z-[150]">
      <button
        type="button"
        onClick={handleInstall}
        disabled={installing}
        aria-label="Install KrishiAI Game Hub"
        className="flex items-center gap-2 rounded-full border-2 border-emerald-200 bg-emerald-700 px-4 py-3 font-black text-white shadow-[0_8px_28px_rgba(6,95,70,0.3)] transition hover:bg-emerald-800 active:scale-95 disabled:cursor-wait disabled:opacity-70"
      >
        <Download className="h-5 w-5" />
        <span>{installing ? 'ইনস্টল হচ্ছে…' : 'অ্যাপ ইনস্টল'}</span>
      </button>
    </div>
  );
}
