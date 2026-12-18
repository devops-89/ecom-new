import type { OfficeListProps } from "@/types/contact.types";

import OfficeCard from "./OfficeCard";

export default function OfficeList({ offices }: OfficeListProps) {
  return (
    <aside
      data-aos="fade-up"
      className="order-2 grid grid-cols-1 gap-6 self-start sm:grid-cols-2 lg:order-1 lg:sticky lg:top-28 lg:flex lg:flex-col lg:gap-14"
    >
      {offices.map((office) => (
        <OfficeCard key={office.country} office={office} />
      ))}
    </aside>
  );
}
