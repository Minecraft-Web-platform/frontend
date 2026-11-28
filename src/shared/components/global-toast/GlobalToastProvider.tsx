import React, { useCallback, useEffect, useMemo, useState, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import useAuthStore from '../../../store/auth.store';
import { IAchievement } from '../../../modules/achievements/types/achievements.types';
import { playAchievementSound } from '../../utils/audio.utils';
import { ToastContext, type ToastApi, type ToastVariant } from './toast.context';
import './global-toast.scss';
import { useShallow } from 'zustand/react/shallow';

const SERVER_URL = import.meta.env.VITE_BACKEND_URL;

interface AchievementToastItem {
  id: string;
  achievement: IAchievement;
}

interface NotificationToastItem {
  id: string;
  message: string;
  title?: string;
  variant: ToastVariant;
}

const VARIANT_ICONS: Record<ToastVariant, React.ReactNode> = {
  success: <CheckCircle2 size={20} />,
  error: <AlertCircle size={20} />,
  warning: <AlertTriangle size={20} />,
  info: <Info size={20} />,
};

export const GlobalToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { t } = useTranslation('profile');
  const { accessToken } = useAuthStore(useShallow((state) => ({ accessToken: state.accessToken })));
  const [achievementToasts, setAchievementToasts] = useState<AchievementToastItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationToastItem[]>([]);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const show = useCallback(
    (message: string, variant: ToastVariant = 'info', title?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setNotifications((prev) => [...prev, { id, message, variant, title }]);
      setTimeout(() => {
        dismissNotification(id);
      }, 4500);
    },
    [dismissNotification]
  );

  const toastApi = useMemo<ToastApi>(
    () => ({
      show,
      success: (message, title) => show(message, 'success', title),
      error: (message, title) => show(message, 'error', title),
      info: (message, title) => show(message, 'info', title),
      warning: (message, title) => show(message, 'warning', title),
    }),
    [show]
  );

  useEffect(() => {
    if (!accessToken) return;

    let eventSource: EventSource | null = null;

    const closeStream = () => {
      clearTimeout(timer);
      if (eventSource) {
        eventSource.close();
        eventSource = null;
      }
    };

    // Use a small delay to handle React StrictMode double rendering
    const timer = setTimeout(() => {
      eventSource = new EventSource(`${SERVER_URL}/achievements/stream?token=${accessToken}`);

      eventSource.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.achievement) {
            const newToast: AchievementToastItem = {
              id: Date.now().toString(),
              achievement: payload.achievement,
            };

            setAchievementToasts((prev) => [...prev, newToast]);
            playAchievementSound(payload.achievement.rarity);

            setTimeout(() => {
              setAchievementToasts((prev) => prev.filter((item) => item.id !== newToast.id));
            }, 10000);
          }
        } catch (err) {
          console.error('Failed to parse SSE data', err);
        }
      };

      eventSource.onerror = (error) => {
        console.error('SSE Error (will auto-reconnect):', error);
      };
    }, 100);

    window.addEventListener('pagehide', closeStream);
    window.addEventListener('beforeunload', closeStream);

    return () => {
      window.removeEventListener('pagehide', closeStream);
      window.removeEventListener('beforeunload', closeStream);
      closeStream();
    };
  }, [accessToken]);

  return (
    <ToastContext.Provider value={toastApi}>
      {children}
      <div className="toast-container">
        {notifications.map((item) => (
          <div key={item.id} className={`app-toast app-toast--${item.variant}`} role="status">
            <div className="app-toast__icon">{VARIANT_ICONS[item.variant]}</div>
            <div className="app-toast__content">
              {item.title && <h4>{item.title}</h4>}
              <p>{item.message}</p>
            </div>
            <button
              type="button"
              className="app-toast__close"
              onClick={() => dismissNotification(item.id)}
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>
        ))}

        {achievementToasts.map((toast) => {
          const rarity = toast.achievement.rarity || 'common';
          const rarityLabel = t(`achievements.rarities.${rarity}`, {
            defaultValue: t('achievements.unlocked'),
          });

          return (
            <div key={toast.id} className={`achievement-toast rarity-${rarity}`}>
              <div className="toast-icon">
                {toast.achievement.iconUrl ? (
                  <img src={toast.achievement.iconUrl} alt="achievement" />
                ) : (
                  <span>🏆</span>
                )}
              </div>
              <div className="toast-content">
                <h4>{rarityLabel}</h4>
                <p>{toast.achievement.title}</p>
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};
