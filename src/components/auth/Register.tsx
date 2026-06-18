import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';
import { zxcvbn } from 'zxcvbn-ts';

export function Register() {
  const navigate = useNavigate();
  const { register } = useAuthStore();
  const { showToast } = useToastStore();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [strength, setStrength] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }
    
    if (password.length < 12) {
      showToast('Password must be at least 12 characters', 'error');
      return;
    }
    
    if (strength < 3) {
      showToast('Password is too weak', 'error');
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

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (value.length > 0) {
      const result = zxcvbn(value);
      setStrength(result.score);
    } else {
      setStrength(0);
    }
  };

  const strengthLabels = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
  const strengthColors = ['bg-[var(--color-error)]', 'bg-[var(--color-error)]', 'bg-yellow-500', 'bg-lime-500', 'bg-[var(--color-success)]'];

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md" elevated padding="lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Create Vault</CardTitle>
          <CardDescription>Set a strong master password to protect your data</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Master Password</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => handlePasswordChange(e.target.value)}
                placeholder="Enter master password"
                autoComplete="new-password"
                required
                minLength={12}
              />
              {password && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1 h-2" role="progressbar" aria-valuenow={strength} aria-valuemin={0} aria-valuemax={4}>
                    {[0, 1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className={`flex-1 rounded ${i <= strength ? strengthColors[strength] : 'bg-[var(--color-border)]'}`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-[var(--color-text-muted)]">Strength: {strengthLabels[strength]}</p>
                </div>
              )}
            </div>
            <div>
              <label className="label">Confirm Password</label>
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm master password"
                autoComplete="new-password"
                required
                error={confirmPassword && password !== confirmPassword ? 'Passwords do not match' : undefined}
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
          <Button type="submit" form="register-form" loading={isLoading} size="lg" className="w-full">
            Create Vault
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}