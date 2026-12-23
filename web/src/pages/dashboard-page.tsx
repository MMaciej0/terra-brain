import { Container } from '@/components/container';
import { Logo } from '@/components/logo';
import { useAuth } from '@/features/auth/auth-context';

// TODO: placeholder until the greeting, board and light cards are built.
export function DashboardPage() {
  const { user } = useAuth();

  return (
    <Container asChild>
      <main className="flex min-h-svh flex-col gap-6">
        <header className="flex items-center gap-3">
          <Logo className="size-10" />
          <h1 className="text-[22px] font-bold">Terra Brain</h1>
        </header>
        <p className="text-muted-foreground">Dashboard is coming next.</p>
        {JSON.stringify(user)}
      </main>
    </Container>
  );
}
