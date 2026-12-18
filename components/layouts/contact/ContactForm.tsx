"use client";

import { useEffect, useRef, useState } from "react";
import { useFormik } from "formik";
import { MuiTelInput } from "mui-tel-input";
import { Autocomplete, TextField, Box } from "@mui/material";
import ReactCountryFlag from "react-country-flag";

import FormField from "./FormField";
import RecaptchaWidget, { type RecaptchaWidgetHandle } from "./RecaptchaWidget";

import { COUNTRY_OPTIONS } from "@/utils/generic-data";
import { contactValidationSchema } from "@/schemas/contact.schema";
import type { FormData, ContactFormProps } from "@/types/contact.types";

const INITIAL_VALUES: FormData = {
  name: "",
  email: "",
  phone: "",
  country: "",
  brandName: "",
  businessNature: "",
  category: "",
  currentSales: "",
  averageSalesPrice: "",
  targetSales: "",
};

const getMuiOutlinedFieldSx = (hasError: boolean) =>
  ({
    minWidth: 0,
    "& .MuiOutlinedInput-root": {
      height: "48px",
      borderRadius: "8px",
      backgroundColor: hasError ? "rgba(254, 242, 242, 0.4)" : "#fafafa",
      fontSize: "16px",
      color: "#111827",
      transition: "all 0.2s ease",
      paddingTop: "0 !important",
      paddingBottom: "0 !important",
      "& fieldset": {
        borderColor: hasError ? "#f22626" : "#d1d5db",
        borderWidth: "1px",
      },
      "&:hover fieldset": {
        borderColor: hasError ? "#f22626" : "#9ca3af",
      },
      "&.Mui-focused": {
        backgroundColor: hasError ? "rgba(254, 242, 242, 0.4)" : "#ffffff",
        boxShadow: hasError
          ? "0 0 0 2px rgba(242, 38, 38, 0.15)"
          : "0 0 0 2px rgba(17, 17, 17, 0.1)",
      },
      "&.Mui-focused fieldset": {
        borderColor: hasError ? "#f22626" : "#111111",
        borderWidth: "1px",
      },
    },
    "& .MuiInputBase-input": {
      padding: "10px 12px",
      fontSize: "16px",
      color: "#111827",
      "&::placeholder": {
        color: "#9ca3af",
        fontSize: "14px",
        opacity: 1,
      },
    },
    "& .MuiFormHelperText-root": {
      marginLeft: 0,
      marginTop: "6px",
      fontSize: "12px",
      fontWeight: 500,
      color: "#f22626",
    },
  }) as const;

export default function ContactForm({
  onSubmitSuccess,
  recaptchaSiteKey,
}: ContactFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const recaptchaRef = useRef<RecaptchaWidgetHandle>(null);
  const formStartedAtRef = useRef<number>(0);

  useEffect(() => {
    formStartedAtRef.current = Date.now();
  }, []);

  const effectiveSiteKey =
    recaptchaSiteKey?.trim() ||
    process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY?.trim() ||
    "";

  const formik = useFormik<FormData>({
    initialValues: INITIAL_VALUES,
    validationSchema: contactValidationSchema,
    onSubmit: async (values, { resetForm }) => {
      setSubmitted(false);
      setSubmitError(null);

      try {
        let recaptchaToken = "";
        if (effectiveSiteKey) {
          if (!recaptchaRef.current) {
            setSubmitError(
              "reCAPTCHA is not ready yet. Please refresh and try again."
            );
            return;
          }
          recaptchaToken = await recaptchaRef.current.execute("contact_form");
        }

        const response = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...values,
            recaptchaToken,
            contactHpUrl: honeypot,
            formStartedAt: formStartedAtRef.current || Date.now(),
          }),
        });

        const data = (await response.json().catch(() => null)) as
          | { error?: string }
          | null;

        if (!response.ok) {
          setSubmitError(
            data?.error || "Failed to submit your enquiry. Please try again."
          );
          return;
        }

        setSubmitted(true);
        if (onSubmitSuccess) {
          onSubmitSuccess(values);
        }
        resetForm();
        setHoneypot("");
        formStartedAtRef.current = Date.now();
      } catch (error) {
        setSubmitError(
          error instanceof Error
            ? error.message
            : "Unable to send your enquiry right now. Please try again later."
        );
      }
    },
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSubmitted(false);
    setSubmitError(null);
    formik.handleChange(e);
  };

  const phoneHasError = Boolean(formik.touched.phone && formik.errors.phone);
  const countryHasError = Boolean(
    formik.touched.country && formik.errors.country
  );

  return (
    <form
      data-aos="fade-up"
      className="order-1 flex flex-col gap-6 rounded-2xl border border-[#ececec] bg-white p-5 shadow-[0_8px_30px_rgba(0,0,0,0.05)] sm:p-8 md:gap-8 lg:order-2 lg:p-10"
      onSubmit={formik.handleSubmit}
      noValidate
    >
      <div className="border-b border-[#ececec] pb-4">
        <h2 className="m-0 text-xl font-extrabold tracking-tight text-[#111] sm:text-2xl">
          Send Us an Enquiry
        </h2>
        <p className="mt-1.5 mb-0 text-sm leading-relaxed text-[#666]">
          Share your brand details and our growth team will reach out within 24–48 business hours.
        </p>
      </div>

      {/* Honeypot trap for automated spam bots */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
      >
        <label htmlFor="contactHpUrl">Leave this field blank</label>
        <input
          id="contactHpUrl"
          name="contactHpUrl"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 md:gap-x-8 md:gap-y-6">
        <FormField
          id="name"
          name="name"
          label="Name*"
          value={formik.values.name}
          error={formik.errors.name}
          touched={formik.touched.name}
          placeholder="Your Name"
          onChange={handleInputChange}
          onBlur={formik.handleBlur}
        />

        {/* MUI Tel Input */}
        <div className="flex min-w-0 flex-col">
          <label
            htmlFor="phone"
            className={`mb-1.5 block text-[13px] font-semibold tracking-[0.2px] ${
              phoneHasError ? "text-[#f22626]" : "text-[#374151]"
            }`}
          >
            Phone<span className="ml-0.5 text-[#f22626]">*</span>
          </label>
          <MuiTelInput
            id="phone"
            value={formik.values.phone}
            onChange={(newPhone) => {
              setSubmitted(false);
              setSubmitError(null);
              formik.setFieldValue("phone", newPhone);
            }}
            onBlur={() => formik.setFieldTouched("phone", true)}
            defaultCountry="IN"
            variant="outlined"
            placeholder="Your Phone Number"
            error={phoneHasError}
            helperText={formik.touched.phone ? formik.errors.phone : ""}
            fullWidth
            sx={getMuiOutlinedFieldSx(phoneHasError)}
          />
        </div>

        <FormField
          id="email"
          name="email"
          type="email"
          label="Email*"
          value={formik.values.email}
          error={formik.errors.email}
          touched={formik.touched.email}
          placeholder="Your Email"
          onChange={handleInputChange}
          onBlur={formik.handleBlur}
        />

        {/* MUI Autocomplete for Country */}
        <div className="flex min-w-0 flex-col">
          <label
            htmlFor="country"
            className={`mb-1.5 block text-[13px] font-semibold tracking-[0.2px] ${
              countryHasError ? "text-[#f22626]" : "text-[#374151]"
            }`}
          >
            Country
          </label>
          <Autocomplete
            id="country"
            options={COUNTRY_OPTIONS}
            getOptionLabel={(option) => option.name}
            value={
              COUNTRY_OPTIONS.find((c) => c.name === formik.values.country) ||
              null
            }
            onChange={(event, newValue) => {
              setSubmitted(false);
              setSubmitError(null);
              formik.setFieldValue("country", newValue ? newValue.name : "");
            }}
            onBlur={() => formik.setFieldTouched("country", true)}
            renderOption={({ key, ...restProps }, option) => (
              <Box
                component="li"
                key={key}
                sx={{ "& > img": { mr: 2, flexShrink: 0 } }}
                {...restProps}
              >
                <ReactCountryFlag
                  countryCode={option.code}
                  svg
                  style={{
                    width: 28,
                    height: 20,
                    marginRight: 10,
                    borderRadius: 2,
                  }}
                />
                {option.name}
              </Box>
            )}
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder="Select Country"
                variant="outlined"
                error={countryHasError}
                helperText={
                  formik.touched.country ? formik.errors.country : ""
                }
                sx={getMuiOutlinedFieldSx(countryHasError)}
              />
            )}
          />
        </div>

        <FormField
          id="brandName"
          name="brandName"
          label="Brand Name*"
          value={formik.values.brandName}
          error={formik.errors.brandName}
          touched={formik.touched.brandName}
          placeholder="Your Brand Name"
          onChange={handleInputChange}
          onBlur={formik.handleBlur}
        />

        <FormField
          id="businessNature"
          name="businessNature"
          label="Nature of Business*"
          value={formik.values.businessNature}
          error={formik.errors.businessNature}
          touched={formik.touched.businessNature}
          placeholder="Your Nature of Business"
          onChange={handleInputChange}
          onBlur={formik.handleBlur}
        />

        <FormField
          id="category"
          name="category"
          label="Category"
          value={formik.values.category}
          error={formik.errors.category}
          touched={formik.touched.category}
          placeholder="Your Category"
          onChange={handleInputChange}
          onBlur={formik.handleBlur}
        />

        <FormField
          id="currentSales"
          name="currentSales"
          label="Current Sales Figure"
          value={formik.values.currentSales}
          error={formik.errors.currentSales}
          touched={formik.touched.currentSales}
          placeholder="Your Current Sales Figure"
          onChange={handleInputChange}
          onBlur={formik.handleBlur}
        />

        <FormField
          id="averageSalesPrice"
          name="averageSalesPrice"
          label="Average Sales Price"
          value={formik.values.averageSalesPrice}
          error={formik.errors.averageSalesPrice}
          touched={formik.touched.averageSalesPrice}
          placeholder="Your Average Sales Price"
          onChange={handleInputChange}
          onBlur={formik.handleBlur}
        />

        <FormField
          id="targetSales"
          name="targetSales"
          label="Target Sales"
          value={formik.values.targetSales}
          error={formik.errors.targetSales}
          touched={formik.touched.targetSales}
          placeholder="Your Target Sales"
          onChange={handleInputChange}
          onBlur={formik.handleBlur}
        />
      </div>

      {effectiveSiteKey && (
        <RecaptchaWidget ref={recaptchaRef} siteKey={effectiveSiteKey} />
      )}

      <div className="flex min-h-14 flex-col gap-3 pt-1 md:min-h-14 md:flex-row md:flex-wrap md:items-center md:gap-4.5">
        <button
          className="h-13 w-full cursor-pointer rounded-lg border border-[#111] bg-[#111] text-[1rem] font-bold text-white transition duration-200 hover:bg-white hover:text-[#111] md:h-13.5 md:w-52 disabled:cursor-not-allowed disabled:opacity-50"
          type="submit"
          disabled={formik.isSubmitting}
        >
          {formik.isSubmitting ? "Submitting..." : "Submit"}
        </button>
        {submitted && (
          <p
            className="m-0 rounded-lg bg-[#ecfdf3] px-4 py-2.5 text-[0.9rem] font-medium text-[#247d39] md:bg-transparent md:p-0 md:text-[0.95rem]"
            role="status"
          >
            Thank you. Your enquiry has been received.
          </p>
        )}
        {submitError && (
          <p
            className="m-0 rounded-lg bg-[#fef2f2] px-4 py-2.5 text-[0.9rem] font-medium text-[#f22626] md:bg-transparent md:p-0 md:text-[0.95rem]"
            role="alert"
          >
            {submitError}
          </p>
        )}
      </div>
    </form>
  );
}


