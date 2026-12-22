import { CircleAlert, Eye, LogOut, WifiOff } from 'lucide-react';

import { Container } from '@/components/container';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';

// TODO: component showcase only. Delete when the login and dashboard pages exist.
export default function App() {
  return (
    <Container asChild size="narrow">
      <main className="flex min-h-svh flex-col gap-8">
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-muted-foreground">
            Buttons
          </h2>
          <Button>Sign in</Button>
          <Button disabled>Sign in (disabled)</Button>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm">
              <LogOut />
              Sign out
            </Button>
            <Button variant="ghost" size="icon" aria-label="Show password">
              <Eye />
            </Button>
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-muted-foreground">
            Alerts
          </h2>
          <Alert variant="warning">
            <WifiOff />
            Lost connection to the server. Reconnecting…
          </Alert>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-muted-foreground">
            Card with fields
          </h2>
          <Card>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input id="email" type="email" placeholder="you@example.com" />
              </Field>
              <Field>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <div className="relative">
                  <Input id="password" type="password" className="pr-14" />
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Show password"
                    className="absolute top-1 right-1"
                  >
                    <Eye />
                  </Button>
                </div>
              </Field>
              <Field>
                <FieldLabel htmlFor="broken">Invalid field</FieldLabel>
                <Input id="broken" aria-invalid defaultValue="not-an-email" />
                <FieldError errors={[{ message: 'Enter a valid email.' }]} />
              </Field>
            </FieldGroup>
            <Alert>
              <CircleAlert />
              Invalid email or password.
            </Alert>
            <Button>Sign in</Button>
          </Card>
        </section>
      </main>
    </Container>
  );
}
