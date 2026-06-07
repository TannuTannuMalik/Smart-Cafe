import { useEffect } from 'react';
import api from '../utils/api';

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64  = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw     = atob(base64);
  return new Uint8Array([...raw].map((c) => c.charCodeAt(0)));
}

export const usePushNotifications = (user) => {
  useEffect(() => {
    if (!user) return;
    const setup = async () => {
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') return;
      try {
        const reg = await navigator.serviceWorker.ready;
        const { data } = await api.get('/push/vapid-public-key');
        const applicationServerKey = urlBase64ToUint8Array(data.publicKey);
        const subscription = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey });
        await api.post('/push/subscribe', { subscription });
      } catch (err) {
        console.error('Push setup error:', err);
      }
    };
    setup();
  }, [user]);
};
