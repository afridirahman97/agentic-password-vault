import { useEffect, useRef } from 'react';
import { useAuthStore } from '@/stores/authStore';

export function useAutoLock(): void {
  const { isLocked, lock, settings } = useAuthStore();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastActivityRef = useRef(Date.now());

  const resetTimer = () => {
    if (isLocked) return;
    
    lastActivityRef.current = Date.now();
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    const timeoutMs = settings.lockTimeout * 60 * 1000;
    timeoutRef.current = setTimeout(() => {
      lock();
    }, timeoutMs);
  };

  useEffect(() => {
    const handleActivity = () => resetTimer();
    const handleBlur = () => {
      if (!isLocked && settings.lockOnBlur) {
        lock();
      }
    };

    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('keydown', handleActivity);
    window.addEventListener('click', handleActivity);
    window.addEventListener('scroll', handleActivity);
    window.addEventListener('blur', handleBlur);

    resetTimer();

    return () => {
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('click', handleActivity);
      window.removeEventListener('scroll', handleActivity);
      window.removeEventListener('blur', handleBlur);
      
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [isLocked, lock, settings.lockTimeout, settings.lockOnBlur]);
}