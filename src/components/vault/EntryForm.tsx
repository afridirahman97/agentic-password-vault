import { useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';

interface EntryFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function EntryForm({ onSuccess, onCancel }: EntryFormProps) {
  const { addEntry } = useAuthStore();
  const { showToast } = useToastStore();
  const [form, setForm] = useState({
    title: '',
    username: '',
    password: '',
    url: '',
    notes: '',
    tags: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!form.title || !form.username || !form.password) {
      showToast('Title, username, and password are required', 'error');
      return;
    }

    setIsLoading(true);
    try {
      await addEntry({
        title: form.title,
        username: form.username,
        password: form.password,
        url: form.url || null,
        notes: form.notes || null,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(t => t) : []
      });
      showToast('Entry added successfully', 'success');
      onSuccess?.();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to add entry', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card elevated padding="lg">
      <CardHeader>
        <CardTitle>Add New Entry</CardTitle>
        <CardDescription>Save a new password entry to your vault</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Website or service name"
            required
          />
          
          <Input
            label="Username"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            placeholder="Username or email"
            required
          />
          
          <Input
            label="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Password"
            required
          />
          
          <Input
            label="URL (optional)"
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
            placeholder="https://example.com"
          />
          
          <Input
            label="Notes (optional)"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Any additional notes"
          />
          
          <Input
            label="Tags (optional)"
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            placeholder="work, personal, etc. (comma separated)"
          />
          
          <div className="flex gap-3 pt-4">
            <Button type="submit" loading={isLoading} className="flex-1">
              Save Entry
            </Button>
            {onCancel && (
              <Button
                type="button"
                variant="ghost"
                onClick={onCancel}
                disabled={isLoading}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}