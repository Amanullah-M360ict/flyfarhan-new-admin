'use client';

import { useEffect, useRef, useState } from 'react';

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      size: 'compact' | 'flexible';
      retry: 'never';
      'refresh-expired': 'manual';
      'refresh-timeout': 'never';
      'response-field': false;
      callback: (token: string) => void;
      'expired-callback': () => void;
      'error-callback': () => void;
      'timeout-callback': () => void;
    }
  ) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

const setting = process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_ENABLED;
const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
const enabled = setting === 'true';
const invalidConfig =
  (setting !== undefined && setting !== 'true' && setting !== 'false') || (enabled && !sitekey);

let scriptLoad: Promise<TurnstileApi> | undefined;

function loadTurnstile() {
  scriptLoad ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script');
    const fail = () => {
      window.clearTimeout(timeout);
      script.remove();
      reject(new Error('Unable to load Cloudflare Turnstile.'));
    };
    const timeout = window.setTimeout(fail, 10000);
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.addEventListener('error', fail, { once: true });
    script.addEventListener(
      'load',
      () => {
        const api = (window as Window & { turnstile?: TurnstileApi }).turnstile;
        if (!api) {
          fail();
          return;
        }
        window.clearTimeout(timeout);
        resolve(api);
      },
      { once: true }
    );
    document.head.append(script);
  }).catch((error) => {
    scriptLoad = undefined;
    throw error;
  });
  return scriptLoad;
}

type Widget = { api: TurnstileApi; id: string };

export function useTurnstile(step: string) {
  const container = useRef<HTMLDivElement>(null);
  const currentWidget = useRef<Widget | null>(null);
  const token = useRef<string | null>(null);
  const submitting = useRef(false);
  const [verifiedStep, setVerifiedStep] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const element = container.current;
    if (!enabled || invalidConfig || !sitekey || !element) return;
    const key = sitekey;
    let active = true;
    let widget: Widget | undefined;

    const clearToken = () => {
      token.current = null;
      setVerifiedStep(null);
    };
    const reportFailure = () => {
      if (!active) return;
      clearToken();
      setFailed(true);
    };

    clearToken();
    setFailed(false);
    loadTurnstile()
      .then((api) => {
        if (!active) return;
        const id = api.render(element, {
          sitekey: key,
          size: element.clientWidth >= 300 ? 'flexible' : 'compact',
          retry: 'never',
          'refresh-expired': 'manual',
          'refresh-timeout': 'never',
          'response-field': false,
          callback: (value) => {
            if (!active || submitting.current) return;
            if (!value || value.length > 2048) {
              reportFailure();
              return;
            }
            token.current = value;
            setVerifiedStep(step);
            setFailed(false);
          },
          'expired-callback': () => {
            if (!active) return;
            clearToken();
            if (!submitting.current && widget) {
              try {
                api.reset(widget.id);
              } catch {
                reportFailure();
              }
            }
          },
          'error-callback': reportFailure,
          'timeout-callback': reportFailure
        });
        widget = { api, id };
        currentWidget.current = widget;
      })
      .catch(reportFailure);

    return () => {
      active = false;
      token.current = null;
      currentWidget.current = null;
      if (widget) widget.api.remove(widget.id);
    };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- Retry intentionally recreates the failed widget even when the login step is unchanged.
  }, [step, attempt]);

  const canSubmit = !invalidConfig && (!enabled || verifiedStep === step);
  const beginSubmission = () => {
    if (!canSubmit || submitting.current || (enabled && !token.current)) {
      return null;
    }
    submitting.current = true;
    const captchaToken = token.current ?? undefined;
    const widget = currentWidget.current;
    token.current = null;
    setVerifiedStep(null);

    return {
      captchaToken,
      finish() {
        submitting.current = false;
        if (widget && currentWidget.current === widget) {
          try {
            widget.api.reset(widget.id);
          } catch {
            setFailed(true);
          }
        }
      }
    };
  };

  const challenge = invalidConfig ? (
    <p role='alert' className='my-3 text-sm text-destructive'>
      Security verification is misconfigured. Please contact support.
    </p>
  ) : enabled ? (
    <div className='my-3'>
      <div key={step} ref={container} />
      {failed && (
        <div className='mt-2 text-sm'>
          <p role='alert'>Security verification could not be completed.</p>
          <button
            type='button'
            className='mt-1 font-semibold text-primary underline'
            onClick={() => {
              if (!submitting.current) setAttempt((previous) => previous + 1);
            }}
          >
            Retry verification
          </button>
        </div>
      )}
    </div>
  ) : null;

  return { challenge, canSubmit, beginSubmission };
}
