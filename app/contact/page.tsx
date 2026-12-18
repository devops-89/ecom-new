import ContactPage from "@/components/layouts/contact";

export const dynamic = "force-dynamic";

export default function Contact() {
  const recaptchaSiteKey =
    process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY?.trim() ||
    process.env.NEXT_RECAPTCHA_SITE_KEY?.trim() ||
    "";

  return <ContactPage recaptchaSiteKey={recaptchaSiteKey} />;
}
