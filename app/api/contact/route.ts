import { NextResponse } from "next/server";
import { Resend } from "resend";
import * as Yup from "yup";

import {
  buildAdminContactEmail,
  buildUserConfirmationEmail,
} from "@/lib/email-templates";
import {
  checkBotSignals,
  checkRateLimit,
  checkRequestOriginAndAgent,
  checkSpamContent,
  getClientIp,
  recordSubmission,
} from "@/lib/spam-protection";
import { contactValidationSchema } from "@/schemas/contact.schema";
import type { FormData } from "@/types/contact.types";

const DEFAULT_ADMIN_EMAIL = "info@digixito.com";
const DEFAULT_BCC_EMAIL = "kunal.sharma@digixito.com";
const DEFAULT_FROM_EMAIL = "The EcomGuru <onboarding@resend.dev>";
const RECAPTCHA_VERIFY_URL = "https://www.google.com/recaptcha/api/siteverify";
const RECAPTCHA_EXPECTED_ACTION = "contact_form";
const RECAPTCHA_MIN_SCORE = 0.5;

interface RecaptchaVerifyResponse {
  success: boolean;
  score?: number;
  action?: string;
  "error-codes"?: string[];
}

function getRecaptchaSecret(): string {
  return (
    process.env.RECAPTCHA_SECRET_KEY?.trim() ||
    process.env.NEXT_RECAPTCHA_SECRET_KEY?.trim() ||
    process.env.NEXT_RECAPTCHA_SECRTE_KEY?.trim() ||
    ""
  );
}

async function verifyRecaptchaToken(
  token: string,
  secret: string,
  remoteIp?: string
): Promise<{ ok: boolean; error?: string; status?: number }> {
  const params = new URLSearchParams({
    secret,
    response: token,
  });
  if (remoteIp) {
    params.set("remoteip", remoteIp);
  }

  try {
    const verifyRes = await fetch(RECAPTCHA_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
      cache: "no-store",
    });

    if (!verifyRes.ok) {
      return {
        ok: false,
        error: "Unable to verify reCAPTCHA right now. Please try again.",
        status: 502,
      };
    }

    const verifyData = (await verifyRes.json()) as RecaptchaVerifyResponse;
    if (!verifyData.success) {
      console.warn("reCAPTCHA verification failed:", verifyData["error-codes"]);
      return {
        ok: false,
        error: "reCAPTCHA verification failed. Please try again.",
        status: 400,
      };
    }

    if (
      verifyData.action &&
      verifyData.action !== RECAPTCHA_EXPECTED_ACTION
    ) {
      console.warn("reCAPTCHA action mismatch:", verifyData.action);
      return {
        ok: false,
        error: "reCAPTCHA verification failed. Please try again.",
        status: 400,
      };
    }

    if (
      typeof verifyData.score === "number" &&
      verifyData.score < RECAPTCHA_MIN_SCORE
    ) {
      console.warn("reCAPTCHA score too low:", verifyData.score);
      return {
        ok: false,
        error: "Suspicious activity detected. Please try again later.",
        status: 403,
      };
    }

    return { ok: true };
  } catch (error) {
    console.error("reCAPTCHA verification request error:", error);
    return {
      ok: false,
      error: "Unable to verify reCAPTCHA right now. Please try again.",
      status: 502,
    };
  }
}

function parseEmailList(raw: string | undefined, fallback: string): string[] {
  const source = raw?.trim() || fallback;
  return source
    .split(",")
    .map((email) => email.trim())
    .filter(Boolean);
}

export async function POST(request: Request) {
  const originCheck = checkRequestOriginAndAgent(request);
  if (!originCheck.ok) {
    console.warn("Blocked contact request:", originCheck.reason);
    return NextResponse.json(
      { error: "Submission blocked." },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const rawBody =
    typeof body === "object" && body !== null
      ? (body as Record<string, unknown>)
      : {};

  const botCheck = checkBotSignals(rawBody.contactHpUrl, rawBody.formStartedAt);
  if (!botCheck.ok) {
    console.warn("Blocked suspected bot submission:", botCheck.reason);
    return NextResponse.json(
      { error: "Unable to process submission. Please refresh and try again." },
      { status: 400 }
    );
  }

  const recaptchaToken =
    typeof rawBody.recaptchaToken === "string"
      ? rawBody.recaptchaToken.trim()
      : "";

  let validated: Yup.InferType<typeof contactValidationSchema>;
  try {
    validated = await contactValidationSchema.validate(body, {
      abortEarly: false,
      stripUnknown: true,
    });
  } catch (err) {
    if (err instanceof Yup.ValidationError) {
      return NextResponse.json(
        {
          error: err.errors[0] || "Please check all required fields.",
          details: err.errors,
        },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Validation failed." },
      { status: 400 }
    );
  }

  const formData: FormData = {
    name: validated.name,
    email: validated.email,
    phone: validated.phone,
    country: validated.country ?? "",
    brandName: validated.brandName,
    businessNature: validated.businessNature,
    category: validated.category ?? "",
    currentSales: validated.currentSales ?? "",
    averageSalesPrice: validated.averageSalesPrice ?? "",
    targetSales: validated.targetSales ?? "",
  };

  const spamCheck = checkSpamContent(formData);
  if (!spamCheck.ok) {
    console.warn("Blocked spam content from:", formData.email);
    return NextResponse.json(
      { error: spamCheck.error || "Invalid submission content." },
      { status: 400 }
    );
  }

  const clientIp = getClientIp(request);
  const rateCheck = checkRateLimit(clientIp, formData.email);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        error: `Too many submissions. Please wait ${rateCheck.retryAfterSeconds ?? 60} seconds and try again.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateCheck.retryAfterSeconds ?? 60),
        },
      }
    );
  }

  const recaptchaSecret = getRecaptchaSecret();
  if (recaptchaSecret) {
    if (!recaptchaToken) {
      return NextResponse.json(
        { error: "Please complete the reCAPTCHA verification." },
        { status: 400 }
      );
    }

    const recaptchaCheck = await verifyRecaptchaToken(
      recaptchaToken,
      recaptchaSecret,
      clientIp !== "unknown" ? clientIp : undefined
    );
    if (!recaptchaCheck.ok) {
      return NextResponse.json(
        { error: recaptchaCheck.error },
        { status: recaptchaCheck.status ?? 400 }
      );
    }
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "Email service is not configured. Missing RESEND_API_KEY." },
      { status: 500 }
    );
  }

  recordSubmission(clientIp, formData.email);

  const fromEmail = process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
  const adminEmails = parseEmailList(
    process.env.CONTACT_RECEIVER_EMAIL,
    DEFAULT_ADMIN_EMAIL
  );
  const bccEmails = parseEmailList(
    process.env.CONTACT_BCC_EMAIL,
    DEFAULT_BCC_EMAIL
  );

  const resend = new Resend(apiKey);
  const adminEmailContent = buildAdminContactEmail(formData);
  const userEmailContent = buildUserConfirmationEmail(formData);

  try {
    const [adminResult, userResult] = await Promise.all([
      resend.emails.send({
        from: fromEmail,
        to: adminEmails,
        bcc: bccEmails.length > 0 ? bccEmails : undefined,
        replyTo: formData.email,
        subject: adminEmailContent.subject,
        html: adminEmailContent.html,
        text: adminEmailContent.text,
      }),
      resend.emails.send({
        from: fromEmail,
        to: [formData.email],
        replyTo: adminEmails[0],
        subject: userEmailContent.subject,
        html: userEmailContent.html,
        text: userEmailContent.text,
      }),
    ]);

    if (adminResult.error) {
      console.error("Resend admin email error:", adminResult.error);
      return NextResponse.json(
        {
          error:
            adminResult.error.message ||
            "Failed to send enquiry notification.",
        },
        { status: 502 }
      );
    }

    if (userResult.error) {
      console.warn("Resend user confirmation email error:", userResult.error);
    }

    return NextResponse.json(
      {
        success: true,
        adminEmailId: adminResult.data?.id ?? null,
        userEmailId: userResult.data?.id ?? null,
        userEmailSent: !userResult.error,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to send contact emails:", error);
    return NextResponse.json(
      { error: "Unable to send your enquiry right now. Please try again later." },
      { status: 500 }
    );
  }
}
