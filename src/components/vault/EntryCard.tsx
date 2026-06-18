import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useClipboard } from '@/hooks/useClipboard';
import { useAuthStore } from '@/stores/authStore';

interface EntryCardProps {
  entry: {
    id: number;
    title: string;
    username: string;
    password: string;
    url: string;
    notes: string;
    tags: string[];
  };
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
}

export function EntryCard({ entry, onEdit, onDelete }: EntryCardProps) {
  const { copy } = useClipboard();
  const { isLocked } = useAuthStore();

  const handleCopyPassword = async () => {
    if (isLocked) return;
    await copy(entry.password);
  };

  return (
    <Card elevated padding="md" className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg line-clamp-1">{entry.title}</CardTitle>
        {entry.url && (
          <a
            href={entry.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-[var(--color-primary)] hover:underline line-clamp-1"
          >
            {entry.url}
          </a>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[var(--color-text-muted)]">Username:</span>
            <span className="text-sm font-medium line-clamp-1">{entry.username}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-[var(--color-text-muted)]">Password:</span>
            <span className="text-sm font-mono line-clamp-1">
              {isLocked ? '••••••••' : entry.password}
            </span>
          </div>
        </div>
        
        {entry.notes && (
          <div className="pt-2 border-t border-[var(--color-border)]">
            <p className="text-sm text-[var(--color-text-muted)] mb-1">Notes:</p>
            <p className="text-sm line-clamp-2">{entry.notes}</p>
          </div>
        )}
        
        {entry.tags && entry.tags.length > 0 && (
          <div className="pt-2 border-t border-[var(--color-border)]">
            <div className="flex flex-wrap gap-1">
              {entry.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-[var(--color-border)] text-[var(--color-text-muted)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
        
        <div className="pt-3 border-t border-[var(--color-border)] flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(entry.id)}
            className="flex-1"
            disabled={isLocked}
          >
            Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(entry.id)}
            className="text-[var(--color-error)] hover:text-[var(--color-error)]"
            disabled={isLocked}
          >
            Delete
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopyPassword}
            className="text-[var(--color-primary)]"
            disabled={isLocked}
          >
            Copy
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}