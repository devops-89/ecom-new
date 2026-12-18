import type { FormFieldProps } from "@/types/contact.types";

export default function FormField({
  id,
  name,
  label,
  value,
  type = "text",
  error,
  touched,
  placeholder,
  onChange,
  onBlur,
}: FormFieldProps) {
  const hasError = Boolean((touched ?? true) && error);
  const isRequired = label.endsWith("*");
  const cleanLabel = isRequired ? label.slice(0, -1) : label;

  return (
    <div className="flex min-w-0 flex-col">
      <label
        className={`mb-1.5 block text-[13px] font-semibold tracking-[0.2px] ${
          hasError ? "text-[#f22626]" : "text-[#374151]"
        }`}
        htmlFor={id}
      >
        {cleanLabel}
        {isRequired && <span className="ml-0.5 text-[#f22626]">*</span>}
      </label>

      <input
        className={`
          h-12
          w-full
          rounded-lg
          border
          px-3.5
          font-[inherit]
          text-[16px]
          outline-none
          transition-all
          duration-200
          placeholder:text-[14px]
          placeholder:text-[#9ca3af]
          ${
            hasError
              ? "border-[#f22626] bg-[#fef2f2]/40 text-[#111827] focus:border-[#f22626] focus:ring-2 focus:ring-[#f22626]/15"
              : "border-[#d1d5db] bg-[#fafafa] text-[#111827] hover:border-[#9ca3af] focus:border-[#111111] focus:bg-white focus:ring-2 focus:ring-[#111111]/10"
          }
        `}
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        aria-describedby={hasError ? `${id}-error` : undefined}
        aria-invalid={hasError}
      />

      {hasError && (
        <p
          id={`${id}-error`}
          className="mt-1.5 mb-0 text-[12px] font-medium text-[#f22626]"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}
