const configuredApiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.trim();

export const API_BASE_URL =
  configuredApiBaseUrl?.replace(/\/+$/, "") || "http://localhost:8000";

export type StudentPayload = {
  name: string;
  email: string;
  phone: string;
  course_type: string;
  experience: string;
  preferred_time: string;
};

export type StudentResponse = StudentPayload & {
  id: string;
  status: string;
  created_at: string;
};

export type CreateOrderResponse = {
  order_id: string;
  amount: number;
  currency: string;
  key_id: string;
};

export type VerifyPaymentResponse = {
  payment_status: string;
  student_status: string;
  invoice_url: string | null;
};

async function request<T>(path: string, init: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init.headers || {}),
      },
    });
  } catch {
    throw new Error(
      `Cannot reach the backend at ${API_BASE_URL}. If the API is running, check CORS and NEXT_PUBLIC_API_URL, then try again.`,
    );
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || "Request failed");
  }
  return data as T;
}

export function registerStudent(payload: StudentPayload) {
  return request<StudentResponse>("/api/students/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function createOrder(studentId: string) {
  return request<CreateOrderResponse>("/api/create-order", {
    method: "POST",
    body: JSON.stringify({ student_id: studentId }),
  });
}

export function verifyPayment(payload: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}) {
  return request<VerifyPaymentResponse>("/api/verify-payment", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
