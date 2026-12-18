"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import Script from "next/script";

interface GrecaptchaV3Instance {
  ready: (callback: () => void) => void;
  execute: (
    siteKey: string,
    options: { action: string }
  ) => Promise<string>;
}

declare global {
  interface Window {
    grecaptcha?: GrecaptchaV3Instance;
  }
}

export interface RecaptchaWidgetHandle {
  execute: (action?: string) => Promise<string>;
}

interface RecaptchaWidgetProps {
  siteKey: string;
}

const SCRIPT_WAIT_TIMEOUT_MS = 6000;
const SCRIPT_POLL_INTERVAL_MS = 100;

/**
 * Loads Google reCAPTCHA v3 and exposes an imperative execute() handle.
 */
const RecaptchaWidget = forwardRef<RecaptchaWidgetHandle, RecaptchaWidgetProps>(
  function RecaptchaWidget({ siteKey }, ref) {
    const scriptErrorRef = useRef(false);

    useImperativeHandle(
      ref,
      () => ({
        execute: async (action = "contact_form") => {
          if (!siteKey) {
            throw new Error("reCAPTCHA site key is missing.");
          }

          if (scriptErrorRef.current) {
            throw new Error(
              "Unable to load reCAPTCHA. Please disable ad blockers and try again."
            );
          }

          const startedAt = Date.now();
          while (!window.grecaptcha?.ready) {
            if (scriptErrorRef.current) {
              throw new Error(
                "Unable to load reCAPTCHA. Please disable ad blockers and try again."
              );
            }
            if (Date.now() - startedAt > SCRIPT_WAIT_TIMEOUT_MS) {
              throw new Error(
                "reCAPTCHA failed to initialize in time. Please refresh and try again."
              );
            }
            await new Promise((resolve) =>
              setTimeout(resolve, SCRIPT_POLL_INTERVAL_MS)
            );
          }

          return new Promise<string>((resolve, reject) => {
            window.grecaptcha!.ready(() => {
              window.grecaptcha!
                .execute(siteKey, { action })
                .then(resolve)
                .catch(() =>
                  reject(
                    new Error(
                      "reCAPTCHA verification failed. Please try again."
                    )
                  )
                );
            });
          });
        },
      }),
      [siteKey]
    );

    if (!siteKey) {
      return null;
    }

    return (
      <Script
        src={`https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`}
        strategy="afterInteractive"
        onLoad={() => {
          scriptErrorRef.current = false;
        }}
        onError={() => {
          scriptErrorRef.current = true;
        }}
      />
    );
  }
);

export default RecaptchaWidget;
