import * as Yup from "yup";

export const contactValidationSchema = Yup.object({
  name: Yup.string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name is too long")
    .required("Name is required"),
  phone: Yup.string()
    .trim()
    .max(30, "Phone number is too long")
    .required("Contact number is required")
    .test(
      "is-valid-phone",
      "Enter a valid phone number with country code",
      (value) => {
        if (!value) return false;
        const digitsOnly = value.replace(/\D/g, "");
        return value.startsWith("+") && digitsOnly.length >= 7 && digitsOnly.length <= 15;
      }
    ),
  email: Yup.string()
    .trim()
    .max(150, "Email is too long")
    .email("Enter a valid email")
    .required("Email is required"),
  country: Yup.string().trim().max(100, "Country is too long").optional(),
  brandName: Yup.string()
    .trim()
    .min(2, "Brand Name must be at least 2 characters")
    .max(120, "Brand Name is too long")
    .required("Brand Name is required"),
  businessNature: Yup.string()
    .trim()
    .min(2, "Nature of Business must be at least 2 characters")
    .max(150, "Nature of Business is too long")
    .required("Nature of Business is required"),
  category: Yup.string().trim().max(120, "Category is too long").optional(),
  currentSales: Yup.string()
    .trim()
    .max(100, "Current Sales Figure is too long")
    .optional(),
  averageSalesPrice: Yup.string()
    .trim()
    .max(100, "Average Sales Price is too long")
    .optional(),
  targetSales: Yup.string()
    .trim()
    .max(100, "Target Sales is too long")
    .optional(),
});
