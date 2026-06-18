import { Header } from './Header';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <Header />
      <main className="container mx-auto px-4 py-6 md:px-6 md:py-8 max-w-6xl">
        {children}
      </main>
    </div>
  );
}