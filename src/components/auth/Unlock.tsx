import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';

export function Unlock() {
  const navigate = useNavigate();
  const { unlock, isLocked } = useAuthStore();
  const { showToast } = useToastStore();
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!password) {
      showToast('Please enter your master password', 'error');
      return;
    }

    setIsLoading(true);
    try {
      await unlock(password);
      showToast('Vault unlocked', 'success');
      navigate('/');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to unlock', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isLocked) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md" elevated padding="lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-12 h-12 rounded-full bg-[var(--color-primary)] flex items-center justify-center">
            <svg className="w-6 h-6 text-[var(--color-surface)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <CardTitle className="text-2xl">Unlock Vault</CardTitle>
          <CardDescription>Enter your master password to access your passwords</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Master Password</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Master password"
                autoComplete="current-password"
                required
                autoFocus
              />
            </div>
          </form>
        </CardContent>
        <CardFooter className="justify-center">
          <Button type="submit" loading={isLoading} size="lg" className="w-full">
            Unlock
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}