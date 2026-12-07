import { apiPublic } from "../baseApi";
import type { PaymentCheckout, PaymentConfig, PaymentMethod } from "../paystack-api";
import type { ApplicationFeeStatus } from "./application-fee-api";

/**
 * MP-10: application-fee checkout for approved applicants who are not signed in yet.
 * Credentials match tracking: application code + email.
 *
 * Backend: `POST /api/public/applications/fee-status|fee-payment` and
 * `PUT /api/public/applications/fee-payment/:id/declare`.
 */

export type PublicApplicationFeeStatus = Pick<ApplicationFeeStatus, "owes" | "required" | "fee" | "payment">;

export const fetchPublicApplicationFeeStatus = async (input: {
  code: string;
  email: string;
}): Promise<PublicApplicationFeeStatus> => {
  const response = await apiPublic.post("public/applications/fee-status", {
    code: input.code.trim(),
    email: input.email.trim(),
  });
  return response.data.data;
};

export const startPublicApplicationFeePayment = async (input: {
  code: string;
  email: string;
  method?: PaymentMethod;
}): Promise<{ payment: { _id: string }; checkout?: PaymentCheckout; data?: { _id: string } }> => {
  const response = await apiPublic.post("public/applications/fee-payment", {
    code: input.code.trim(),
    email: input.email.trim(),
    method: input.method,
  });
  // Controller returns { success, data: payment, checkout }
  return {
    payment: response.data.data,
    checkout: response.data.checkout,
    data: response.data.data,
  };
};

export const declarePublicApplicationFeePayment = async (
  paymentId: string,
  input: { code: string; email: string; proof?: File | null; note?: string },
) => {
  const formData = new FormData();
  formData.append("code", input.code.trim());
  formData.append("email", input.email.trim());
  if (input.proof) formData.append("proof", input.proof);
  if (input.note) formData.append("note", input.note);

  const response = await apiPublic.put(`public/applications/fee-payment/${paymentId}/declare`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export type { PaymentConfig };
