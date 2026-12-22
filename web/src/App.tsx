import { Button } from '@/components/ui/button';

// TODO: replace with the login and dashboard pages.
export default function App() {
  return (
    <main className="mx-auto flex min-h-svh max-w-md flex-col justify-center gap-4 p-6">
      <h1 className="text-3xl font-bold">Terra Brain</h1>
      <p className="text-muted-foreground">Theme check: Figtree, moss green.</p>
      <Button size="lg">Sign in</Button>
    </main>
  );
}
