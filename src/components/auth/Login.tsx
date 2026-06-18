import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';

export function Login() {
  const navigate = useNavigate();
  const { register } = useAuthStore();
  const { showToast } = useToastStore();
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password.length < 12) {
      showToast('Password must be at least 12 characters', 'error');
      return;
    }

    setIsLoading(true);
    try {
      await register(password);
      showToast('Account created! Vault unlocked.', 'success');
      navigate('/');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Registration failed', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md" elevated padding="lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Welcome to Vault</CardTitle>
          <CardDescription>Create your master password to get started</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Master Password</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter master password (12+ chars)"
                autoComplete="new-password"
                required
                minLength={12}
              />
            </div>
            <div className="text-sm text-[var(--color-text-muted)] space-y-1">
              <p>• At least 12 characters</p>
              <p>• Mix of uppercase, lowercase, numbers, symbols</p>
              <p>• Avoid common words and patterns</p>
            </div>
          </form>
        </CardContent>
        <CardFooter className="justify-center">
          <Button type="submit" form="login-form" loading={isLoading} size="lg" className="w-full">
            Create Vault
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}