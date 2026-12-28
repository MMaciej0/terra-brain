import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CircleAlert, Eye, EyeOff } from 'lucide-react';
import {
  meResponseSchema,
  signInBodySchema,
  type SignInBody,
} from '@terra-brain/contracts';

import { Container } from '@/components/container';
import { LanguageSwitch } from '@/components/language-switch';
import { useAuth } from '@/features/auth/auth-context';
import { Logo } from '@/components/logo';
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
import { apiFetch, apiSend } from '@/lib/apiFetch';
import { errorKey, type ErrorKey } from '@/lib/errors';

const rootErrorMessages: Record<string, string> = {
  invalid_credentials: 'Invalid email or password.',
  too_many_attempts: 'Too many attempts. Try again in a few minutes.',
  network: 'Can’t reach the server. Check your connection.',
  unknown: 'Something went wrong. Try again.',
} satisfies Record<ErrorKey, string>;

export function LoginPage() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<SignInBody>({
    resolver: zodResolver(signInBodySchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const rootError = form.formState.errors.root;

  const onSubmit = async (data: SignInBody) => {
    try {
      await apiSend('/auth/sign-in', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      const user = await apiFetch('/auth/me', meResponseSchema);
      setUser(user);
      // replace: Back from the dashboard shouldn't return to the login form.
      navigate('/', { replace: true });
    } catch (error) {
      form.setError('root', { type: errorKey(error) });
    }
  };

  return (
    <Container asChild size="narrow">
      <main className="flex min-h-svh flex-col justify-center gap-6">
        <header className="flex flex-col items-center gap-3 text-center">
          <Logo />
          <h1 className="text-[28px] leading-tight font-bold">Terra Brain</h1>
        </header>

        <Card asChild>
          <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup>
              <Controller
                name="email"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="email">Email</FieldLabel>
                    <Input
                      {...field}
                      id="email"
                      type="email"
                      inputMode="email"
                      autoComplete="username"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder="you@example.com"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                name="password"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="password">Password</FieldLabel>
                    <div className="relative">
                      <Input
                        {...field}
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        aria-invalid={fieldState.invalid}
                        className="pr-14"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={
                          showPassword ? 'Hide password' : 'Show password'
                        }
                        aria-pressed={showPassword}
                        onClick={() => setShowPassword((shown) => !shown)}
                        className="absolute top-1 right-1"
                      >
                        {showPassword ? <EyeOff /> : <Eye />}
                      </Button>
                    </div>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </FieldGroup>
            {rootError && (
              <Alert>
                <CircleAlert />
                {rootErrorMessages[rootError.type ?? 'unknown'] ??
                  rootErrorMessages.unknown}
              </Alert>
            )}
            <Button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="mt-2 w-full"
            >
              Sign in
            </Button>
          </form>
        </Card>

        <p className="text-center text-sm text-muted-foreground">
          No sign-up: accounts are created by the admin.
        </p>

        <footer className="flex justify-center">
          <LanguageSwitch />
        </footer>
      </main>
    </Container>
  );
}
