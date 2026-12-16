import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, ExternalLink, HardDrive, Laptop, RefreshCw, Smartphone, X } from 'lucide-react';
import { CURATED_AREA_IMAGES } from '../utils/mapRenderer';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);
  const [isEmbedded, setIsEmbedded] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    const ios = /iphone|ipad|ipod/.test(ua);
    const mobile = ios || /android|mobile/.test(ua);
    setIsIOS(ios);
    setIsDesktop(!mobile);

    try {
      setIsEmbedded(window.self !== window.top);
    } catch {
      setIsEmbedded(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const promptInstall = async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstalled,
    isIOS,
    isDesktop,
    isEmbedded,
    canPromptNative: Boolean(deferredPrompt),
    promptInstall,
  };
}

export const PWAInstallButton: React.FC = () => {
  const {
    isInstalled,
    isIOS,
    isDesktop,
    isEmbedded,
    canPromptNative,
    promptInstall,
  } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [cacheState, setCacheState] = useState<'idle' | 'caching' | 'ready' | 'error'>('idle');
  const [cachedCount, setCachedCount] = useState<number>(0);

  const checkAndWarmOfflineCache = async () => {
    setCacheState('caching');
    try {
      const urlsToCache = [
        '/',
        '/index.html',
        '/manifest.json',
        '/icon.svg',
        '/pwa-192x192.png',
        '/pwa-512x512.png',
        '/apple-touch-icon.png',
        ...CURATED_AREA_IMAGES.map((a) => a.imageUrl),
      ];
      if ('caches' in window) {
        const cache = await caches.open('chancery-pc-offline-v1');
        let okCount = 0;
        await Promise.all(
          urlsToCache.map(async (u) => {
            try {
              const res = await fetch(u, { cache: 'reload' });
              if (res.ok) {
                await cache.put(u, res.clone());
                okCount += 1;
              }
            } catch {
              // Skip unreachable individual asset
            }
          }),
        );
        setCachedCount(okCount);
      }
      if ('serviceWorker' in navigator) {
        try {
          const reg = await navigator.serviceWorker.getRegistration();
          if (reg) await reg.update();
        } catch {
          // Ignore update error
        }
      }
      setCacheState('ready');
    } catch {
      setCacheState('error');
    }
  };

  useEffect(() => {
    if (!showGuide) return;
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then((reg) => {
        if (reg?.active) {
          setCacheState((prev) => (prev === 'idle' ? 'ready' : prev));
        }
      }).catch(() => {});
    }
  }, [showGuide]);

  const handleInstallClick = async () => {
    if (canPromptNative) {
      const accepted = await promptInstall();
      if (accepted) return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded-lg hover:bg-amber-100 whitespace-nowrap"
        title="Install Chancery on your PC or Phone for 1-click offline use"
      >
        {isDesktop ? <Laptop className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
        {isInstalled ? 'Offline Ready' : 'Offline App'}
      </button>

      {showGuide && (
        <div
          onClick={() => setShowGuide(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
              <div className="flex items-center gap-2">
                {isDesktop ? (
                  <Laptop className="w-4 h-4 text-amber-800" />
                ) : (
                  <Smartphone className="w-4 h-4 text-amber-800" />
                )}
                <h3 className="text-sm font-bold text-slate-900">
                  {isIOS
                    ? 'Install Offline on iPhone / iPad'
                    : isDesktop
                    ? 'Use Offline on PC (1-Click Desktop App)'
                    : 'Install Offline App'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1 text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Offline Cache Status & Pre-Cache Button */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                  <HardDrive className="w-4 h-4 text-slate-700" />
                  <span>PC Offline Studio Storage</span>
                </div>
                {cacheState === 'ready' ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Cached{cachedCount > 0 ? ` (${cachedCount} files)` : ''}
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-500">IndexedDB Active</span>
                )}
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                All campaigns, portraits, coats of arms, and maps save straight into your browser&apos;s local database. Cache all studio assets below before disconnecting from the internet.
              </p>
              <button
                type="button"
                disabled={cacheState === 'caching'}
                onClick={checkAndWarmOfflineCache}
                className="w-full py-2 px-3 text-xs font-semibold bg-white border border-slate-300 hover:bg-slate-100 text-slate-900 rounded-lg inline-flex items-center justify-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${cacheState === 'caching' ? 'animate-spin' : ''}`} />
                {cacheState === 'caching'
                  ? 'Downloading Offline Studio Assets...'
                  : cacheState === 'ready'
                  ? 'Re-Sync Offline Assets to This PC'
                  : 'Cache All Studio Files for Offline PC'}
              </button>
            </div>

            {isIOS ? (
              <ol className="text-xs text-slate-700 space-y-2 list-decimal pl-4">
                <li>
                  Tap the <strong>Share</strong> button in Safari&apos;s toolbar.
                </li>
                <li>
                  Scroll down and tap <strong>Add to Home Screen</strong>.
                </li>
              </ol>
            ) : isDesktop ? (
              <div className="text-xs text-slate-700 space-y-2.5 leading-relaxed">
                {canPromptNative ? (
                  <button
                    type="button"
                    onClick={() => promptInstall()}
                    className="w-full py-2.5 px-4 text-xs font-semibold bg-amber-800 hover:bg-amber-900 text-white rounded-lg inline-flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Install Chancery Desktop App Now
                  </button>
                ) : (
                  <>
                    {isEmbedded && (
                      <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-2">
                        <p className="text-[11px] text-amber-950 font-medium">
                          You are viewing Chancery inside an embedded preview frame, which hides your browser&apos;s Desktop Install icon. Open it directly in its own window first:
                        </p>
                        <a
                          href={typeof window !== 'undefined' ? window.location.href : '/'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-2 px-3 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 inline-flex items-center justify-center gap-1.5"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Open Standalone Window for Desktop Install
                        </a>
                      </div>
                    )}
                    <ol className="space-y-1.5 list-decimal pl-4 text-xs text-slate-700">
                      <li>
                        In <strong>Chrome</strong> or <strong>Edge</strong> on PC, click the{' '}
                        <strong>Install (⊕)</strong> icon in the right side of the address bar — or open <strong>Menu (⋮) → Cast, save, and share → Install page as app</strong>.
                      </li>
                      <li>
                        This puts a real <strong>Chancery</strong> shortcut on your Desktop/Start Menu that opens and saves offline with zero internet.
                      </li>
                      <li>
                        Want a single file you can double-click anywhere? Use <strong>Exports → Export HTML Game (.html)</strong> to save your playable game as one standalone offline file.
                      </li>
                    </ol>
                  </>
                )}
              </div>
            ) : (
              <div className="text-xs text-slate-700 space-y-2.5 leading-relaxed">
                <p>
                  Open your browser menu (<strong>⋮</strong>) and tap <strong>Install App</strong> or <strong>Add to Home Screen</strong>.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};
