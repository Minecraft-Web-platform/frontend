import { useContext } from 'react';
import { ToastContext, type ToastApi } from '../components/global-toast/toast.context';

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within GlobalToastProvider');
  }
  return ctx;
}
