"use client";

import ContactForm from "@/components/layouts/contact/ContactForm";
import ContactHero from "@/components/layouts/contact/ContactHero";
import OfficeList from "@/components/layouts/contact/OfficeList";
import BrandGrid from "@/components/layouts/home/BrandGrid";
import { OFFICES } from "@/utils/generic-data";
import type { ContactPageProps } from "@/types/contact.types";

export default function ContactPage({ recaptchaSiteKey }: ContactPageProps) {
  return (
    <div className="w-full overflow-x-clip">
      <ContactHero />

      <section
        className="min-h-screen grid grid-cols-1 gap-8 bg-[#F9F9F9] px-4 py-10 sm:gap-12 sm:px-8 sm:py-16 md:px-12 md:py-24 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-20 lg:px-20 lg:py-32"
        id="contact"
      >
        <OfficeList offices={OFFICES} />

        <ContactForm recaptchaSiteKey={recaptchaSiteKey} />
      </section>

      <BrandGrid />
    </div>
  );
}

