const configuredApiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.trim();

export const API_BASE_URL =
  configuredApiBaseUrl?.replace(/\/+$/, "") || "";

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

function readErrorMessage(detail: unknown): string {
  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }

  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) => {
        if (typeof item === "string") return item;
        if (item && typeof item === "object" && "msg" in item) {
          const msg = item.msg;
          return typeof msg === "string" ? msg : null;
        }
        return null;
      })
      .filter((message): message is string => Boolean(message));

    if (messages.length > 0) {
      return messages.join(". ");
    }
  }

  if (detail && typeof detail === "object") {
    if ("message" in detail && typeof detail.message === "string") {
      return detail.message;
    }
    if ("error" in detail && typeof detail.error === "string") {
      return detail.error;
    }
  }

  return "Request failed";
}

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
      `Cannot reach the backend at ${API_BASE_URL || "the current site origin"}. Check BACKEND_ORIGIN or NEXT_PUBLIC_API_URL, then try again.`,
    );
  }
  const rawBody = await response.text();
  let data: { detail?: unknown } = {};
  if (rawBody) {
    try {
      data = JSON.parse(rawBody) as { detail?: unknown };
    } catch {
      data = { detail: rawBody.trim() };
    }
  }
  if (!response.ok) {
    throw new Error(readErrorMessage(data.detail));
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
