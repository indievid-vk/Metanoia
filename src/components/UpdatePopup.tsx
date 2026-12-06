import { useEffect, useRef } from 'react';
// @ts-ignore - Virtual module from vite-plugin-pwa
import { useRegisterSW } from 'virtual:pwa-register/react';
import { toast } from '../hooks/useToast';

const CURRENT_VERSION = '1.2.6';

const safeStorageGet = (storage: Storage, key: string): string | null => {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
};

const safeStorageSet = (storage: Storage, key: string, value: string) => {
  try {
    storage.setItem(key, value);
  } catch {
    // Ignore iOS private/restricted storage errors
  }
};

const safeStorageRemove = (storage: Storage, key: string) => {
  try {
    storage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
};

export default function UpdatePopup() {
  const isOnline = () => typeof navigator !== 'undefined' && navigator.onLine;
  const swUpdateIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isDevMode = Boolean((import.meta as any).env?.DEV);

  const rSW = useRegisterSW({
    onRegistered(registration) {
      if (registration && isOnline() && !isDevMode) {
        registration.update().catch(() => {});
        if (swUpdateIntervalRef.current) clearInterval(swUpdateIntervalRef.current);
        swUpdateIntervalRef.current = setInterval(() => {
          if (isOnline()) {
            registration.update().catch(() => {});
          }
        }, 60 * 60 * 1000);
      }
    }
  });

  const [needUpdate] = (rSW && rSW.needUpdate) || [false, () => {}];
  const updateServiceWorker = (rSW && rSW.updateServiceWorker) || null;

  // 1. Background Service Worker update check (never blocks app launch or loops on iOS)
  useEffect(() => {
    if (!isOnline() || isDevMode || !('serviceWorker' in navigator)) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isOnline()) {
        navigator.serviceWorker.ready
          .then((reg) => {
            if (isOnline()) reg.update().catch(() => {});
          })
          .catch(() => {});
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isDevMode]);

  // 2. If a waiting Service Worker is detected, activate it silently at most once per session (never blocking modal)
  useEffect(() => {
    if (!needUpdate || isDevMode || !isOnline()) return;

    const alreadyApplied = safeStorageGet(sessionStorage, 'pwa_sw_applied_v') === CURRENT_VERSION;
    if (alreadyApplied) return;

    safeStorageSet(sessionStorage, 'pwa_sw_applied_v', CURRENT_VERSION);
    if (typeof updateServiceWorker === 'function') {
      updateServiceWorker(false).catch(() => {});
    }
  }, [needUpdate, isDevMode, updateServiceWorker]);

  // 3. Track version upgrade cleanly without blocking modal or reload loop
  useEffect(() => {
    const storedVersion = safeStorageGet(localStorage, 'appVersion');
    const justUpdated = safeStorageGet(localStorage, 'app_just_updated');

    // Always clean up legacy flag from earlier versions that could cause repeated popups on iOS
    if (justUpdated) {
      safeStorageRemove(localStorage, 'app_just_updated');
    }

    if (storedVersion && storedVersion !== CURRENT_VERSION) {
      safeStorageSet(localStorage, 'appVersion', CURRENT_VERSION);
      // Show a brief, non-blocking toast instead of a fullscreen modal that could trap iOS users
      toast.success('Приложение обновлено до новой версии');
    } else if (!storedVersion) {
      safeStorageSet(localStorage, 'appVersion', CURRENT_VERSION);
    }

    // Ensure legacy global popup flags never stay stuck true
    (window as any).pwaPopupActive = false;
    (window as any).pwaPopupVisible = false;
  }, []);

  // 4. Silent version.json check — triggers SW update in background ONLY, never forces reload loop
  useEffect(() => {
    if (!isOnline() || isDevMode) return;

    const checkVersionJson = async () => {
      if (!isOnline()) return;
      try {
        const res = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (data?.version && data.version !== CURRENT_VERSION && 'serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          for (const reg of regs) {
            reg.update().catch(() => {});
          }
        }
      } catch {
        // Ignore offline/network errors
      }
    };

    checkVersionJson();
    const interval = setInterval(checkVersionJson, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, [isDevMode]);

  useEffect(() => {
    return () => {
      if (swUpdateIntervalRef.current) {
        clearInterval(swUpdateIntervalRef.current);
        swUpdateIntervalRef.current = null;
      }
      (window as any).pwaPopupActive = false;
      (window as any).pwaPopupVisible = false;
    };
  }, []);

  // Never render a blocking fullscreen modal on startup
  return null;
}
