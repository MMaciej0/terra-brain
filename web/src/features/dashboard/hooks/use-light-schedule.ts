import { useEffect, useState } from 'react';
import {
  lightScheduleResponseSchema,
  lightScheduleSchema,
  type LightSchedule,
} from '@terra-brain/contracts';

import { apiFetch } from '@/lib/apiFetch';
import { errorKey, type ErrorKey } from '@/lib/errors';

const getLightSchedule = async (signal: AbortSignal) => {
  const { schedule } = await apiFetch(
    '/light/schedule',
    lightScheduleResponseSchema,
    { signal },
  );
  return schedule;
};

const saveLightSchedule = (schedule: LightSchedule) =>
  apiFetch('/light/schedule', lightScheduleSchema, {
    method: 'PUT',
    body: JSON.stringify(schedule),
  });

type Load =
  | { status: 'loading' }
  | { status: 'ready'; schedule: LightSchedule | null }
  | { status: 'error'; error: ErrorKey };

export function useLightSchedule() {
  const [load, setLoad] = useState<Load>({ status: 'loading' });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<ErrorKey | null>(null);

  useEffect(() => {
    // Cancels the request when the dashboard closes (and React's dev double run).
    const controller = new AbortController();

    getLightSchedule(controller.signal)
      .then((schedule) => setLoad({ status: 'ready', schedule }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setLoad({ status: 'error', error: errorKey(error) });
      });

    return () => controller.abort();
  }, []);

  /** Resolves true when saved, so the form knows it can close. */
  const save = async (schedule: LightSchedule): Promise<boolean> => {
    setSaving(true);
    setSaveError(null);

    try {
      const saved = await saveLightSchedule(schedule);
      setLoad({ status: 'ready', schedule: saved });
      return true;
    } catch (error) {
      setSaveError(errorKey(error));
      return false;
    } finally {
      setSaving(false);
    }
  };

  return { ...load, saving, saveError, save };
}

export type LightScheduleState = ReturnType<typeof useLightSchedule>;
