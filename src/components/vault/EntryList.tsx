import { useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { EntryCard } from './EntryCard';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToastStore } from '@/stores/toastStore';

export function EntryList() {
  const { entries, isLocked, deleteEntry, updateEntry, setSearchQuery, filteredEntries } = useAuthStore();
  const { showToast } = useToastStore();
  const [searchQuery, setSearchQueryState] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ title: '', username: '', password: '', url: '', notes: '', tags: '' });

  const filtered = filteredEntries();

  const handleSearch = (value: string) => {
    setSearchQueryState(value);
    setSearchQuery(value);
  };

  const handleEdit = (id: number) => {
    const entry = entries.find(e => e.id === id);
    if (entry) {
      setEditingId(id);
      setEditForm({
        title: entry.title,
        username: entry.username,
        password: entry.password,
        url: entry.url || '',
        notes: entry.notes || '',
        tags: entry.tags ? entry.tags.join(', ') : ''
      });
    }
  };

  const handleSaveEdit = async () => {
    if (!editingId) return;
    
    const updates: any = {
      title: editForm.title,
      username: editForm.username,
      password: editForm.password,
      url: editForm.url || null,
      notes: editForm.notes || null,
      tags: editForm.tags ? editForm.tags.split(',').map(t => t.trim()).filter(t => t) : []
    };

    try {
      await updateEntry(editingId, updates);
      showToast('Entry updated', 'success');
      setEditingId(null);
      setEditForm({ title: '', username: '', password: '', url: '', notes: '', tags: '' });
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to update entry', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this entry?')) {
      try {
        await deleteEntry(id);
        showToast('Entry deleted', 'success');
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Failed to delete entry', 'error');
      }
    }
  };

  if (isLocked) {
    return (
      <Card className="text-center py-12" padding="lg">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--color-border)] flex items-center justify-center">
          <svg className="w-8 h-8 text-[var(--color-text-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-[var(--color-text)] mb-2">Vault is locked</h3>
        <p className="text-[var(--color-text-muted)]">Unlock the vault to view your passwords</p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Input
            type="text"
            placeholder="Search entries..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full"
          />
          {searchQuery && (
            <button
              onClick={() => handleSearch('')}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
        <div className="text-sm text-[var(--color-text-muted)]">
          {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="text-center py-12" padding="lg">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--color-border)] flex items-center justify-center">
            <svg className="w-8 h-8 text-[var(--color-text-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-[var(--color-text)] mb-2">No entries found</h3>
          <p className="text-[var(--color-text-muted)] mb-4">
            {searchQuery ? 'Try a different search term' : 'Add your first password entry'}
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {editingId === entry.id ? (
            <Card elevated padding="md" className="col-span-full">
              <div className="space-y-3">
                <Input
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  placeholder="Title"
                />
                <Input
                  value={editForm.username}
                  onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                  placeholder="Username"
                />
                <Input
                  type="password"
                  value={editForm.password}
                  onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                  placeholder="Password"
                />
                <Input
                  value={editForm.url}
                  onChange={(e) => setEditForm({ ...editForm, url: e.target.value })}
                  placeholder="URL (optional)"
                />
                <Input
                  value={editForm.notes}
                  onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                  placeholder="Notes (optional)"
                />
                <Input
                  value={editForm.tags}
                  onChange={(e) => setEditForm({ ...editForm, tags: e.target.value })}
                  placeholder="Tags (comma separated)"
                />
                <div className="flex gap-2">
                  <Button onClick={handleSaveEdit} size="sm">
                    Save
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditingId(null);
                      setEditForm({ title: '', username: '', password: '', url: '', notes: '', tags: '' });
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </Card>
          ) : (
            filtered.map((entry) => (
              <EntryCard
                key={entry.id}
                entry={entry}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}