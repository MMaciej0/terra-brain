import { useState } from 'react';
import { useTranslation } from 'react-i18next';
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
import { useValidationMessage } from '@/lib/use-validation-message';

export function LoginPage() {
  const { t } = useTranslation(['auth', 'common']);
  const validationMessage = useValidationMessage();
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

  // setError below only ever stores an ErrorKey as the type.
  const rootErrorKey = form.formState.errors.root?.type as ErrorKey | undefined;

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
    <>
      {/* Same spot as the dashboard's account menu: after sign-in the avatar takes its place. */}
      <div className="pointer-events-none absolute inset-x-0 top-0">
        <Container className="flex justify-end pb-0">
          {/* h-11: the avatar's height, so both sit on the same line. */}
          <div className="flex h-11 items-center">
            <LanguageSwitch className="pointer-events-auto" />
          </div>
        </Container>
      </div>

      <Container asChild size="narrow">
        <main className="flex min-h-svh flex-col justify-center gap-6 py-20">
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
                      <FieldLabel htmlFor="email">
                        {t('signIn.email')}
                      </FieldLabel>
                      <Input
                        {...field}
                        id="email"
                        type="email"
                        inputMode="email"
                        autoComplete="username"
                        autoCapitalize="none"
                        spellCheck={false}
                        placeholder={t('signIn.emailPlaceholder')}
                        aria-invalid={fieldState.invalid}
                      />
                      {fieldState.invalid && (
                        <FieldError
                          errors={[
                            {
                              message: validationMessage(
                                fieldState.error?.message,
                              ),
                            },
                          ]}
                        />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  name="password"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="password">
                        {t('signIn.password')}
                      </FieldLabel>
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
                            showPassword
                              ? t('signIn.hidePassword')
                              : t('signIn.showPassword')
                          }
                          aria-pressed={showPassword}
                          onClick={() => setShowPassword((shown) => !shown)}
                          className="absolute top-1 right-1"
                        >
                          {showPassword ? <EyeOff /> : <Eye />}
                        </Button>
                      </div>
                      {fieldState.invalid && (
                        <FieldError
                          errors={[
                            {
                              message: validationMessage(
                                fieldState.error?.message,
                              ),
                            },
                          ]}
                        />
                      )}
                    </Field>
                  )}
                />
              </FieldGroup>
              {rootErrorKey && (
                <Alert>
                  <CircleAlert />
                  {t(`common:requestErrors.${rootErrorKey}`)}
                </Alert>
              )}
              <Button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="mt-2 w-full"
              >
                {t('signIn.submit')}
              </Button>
            </form>
          </Card>

          <p className="text-center text-sm text-muted-foreground">
            {t('signIn.noSignUp')}
          </p>
        </main>
      </Container>
    </>
  );
}
