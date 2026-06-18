import { useCallback } from 'react';
import { useToastStore } from '@/stores/toastStore';

export function useClipboard(): { copy: (text: string) => Promise<void> } {
  const { showToast } = useToastStore();

  const copy = useCallback(async (text: string): Promise<void> => {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Copied to clipboard', 'success', 2000);
      
      setTimeout(async () => {
        try {
          await navigator.clipboard.writeText('');
        } catch {
          // Ignore clipboard clear errors
        }
      }, 30000);
    } catch (error) {
      showToast('Failed to copy', 'error', 3000);
      throw error;
    }
  }, [showToast]);

  return { copy };
}