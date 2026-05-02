"use client";

import { FormEvent, useState } from "react";
import {
  CreateOrderResponse,
  StudentPayload,
  StudentResponse,
  createOrder,
  registerStudent,
  verifyPayment,
} from "@/lib/api";
import { COURSE_OPTIONS, COURSE_OPTIONS_BY_ID } from "@/lib/courses";
import { RazorpaySuccessResponse, loadRazorpay } from "@/lib/razorpay";

const initialForm: StudentPayload = {
  name: "",
  email: "",
  phone: "+91",
  course_type: "python-bootcamp",
  experience: "beginner",
  preferred_time: "weekday-evening",
};

type Status = "idle" | "registering" | "registered" | "paying" | "confirmed";

export function RegistrationForm() {
  const [form, setForm] = useState<StudentPayload>(initialForm);
  const [student, setStudent] = useState<StudentResponse | null>(null);
  const [order, setOrder] = useState<CreateOrderResponse | null>(null);
  const [invoiceUrl, setInvoiceUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  const selectedCourse = COURSE_OPTIONS_BY_ID[form.course_type] ?? COURSE_OPTIONS[0];
  const originalPrice = selectedCourse.originalPrice;
  const price = order ? order.amount / 100 : selectedCourse.price;
  const savings = originalPrice - price;
  const hasDiscount = originalPrice > price;

  function resetRegistration() {
    setForm(initialForm);
    setStudent(null);
    setOrder(null);
    setInvoiceUrl(null);
    setStatus("idle");
    setError(null);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setStatus("registering");
    try {
      const registered = await registerStudent(form);
      const createdOrder = await createOrder(registered.id);
      setStudent(registered);
      setOrder(createdOrder);
      setStatus("registered");
    } catch (err) {
      setStatus("idle");
      setError(err instanceof Error ? err.message : "Registration failed");
    }
  }

  async function payNow() {
    if (!student || !order) return;
    setError(null);
    setStatus("paying");
    try {
      await loadRazorpay();
      if (!window.Razorpay) {
        throw new Error("Razorpay Checkout is unavailable");
      }
      const checkout = new window.Razorpay({
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        name: selectedCourse.checkoutName,
        description: selectedCourse.checkoutDescription,
        order_id: order.order_id,
        prefill: {
          name: student.name,
          email: student.email,
          contact: student.phone,
        },
        theme: { color: "#2f7d5a" },
        handler: async (response: RazorpaySuccessResponse) => {
          try {
            const verified = await verifyPayment(response);
            setInvoiceUrl(verified.invoice_url);
            setStatus("confirmed");
          } catch (err) {
            setStatus("registered");
            setError(
              err instanceof Error
                ? err.message
                : "Payment verification failed. Contact support with your payment ID.",
            );
          }
        },
        modal: {
          ondismiss: () => setStatus("registered"),
        },
      });
      checkout.open();
    } catch (err) {
      setStatus("registered");
      setError(err instanceof Error ? err.message : "Payment failed to start");
    }
  }

  if (status === "confirmed" && student) {
    return (
      <section id="register" className="bg-white px-4 py-14 shadow-soft sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="rounded-2xl border border-leaf/20 bg-gradient-to-br from-[#f4fbf7] via-white to-[#eef8f2] p-8 text-center shadow-soft sm:p-12">
            <p className="text-sm font-semibold uppercase tracking-wide text-leaf">
              Payment successful
            </p>
            <h2 className="mt-3 text-3xl font-semibold text-ink sm:text-4xl">
              Your seat is confirmed
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-600">
              We have received your payment for {selectedCourse.label}. Your registration is
              complete, and your confirmation details are shown below.
            </p>

            <div className="mt-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 text-left sm:grid-cols-2">
              <div>
                <p className="text-sm font-medium text-slate-500">Student name</p>
                <p className="mt-1 text-lg font-semibold text-ink">{student.name}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Course</p>
                <p className="mt-1 text-lg font-semibold text-ink">{selectedCourse.label}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Email</p>
                <p className="mt-1 text-lg font-semibold text-ink">{student.email}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Amount paid</p>
                <p className="mt-1 text-lg font-semibold text-ink">
                  INR {price.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {invoiceUrl && (
                <a
                  className="rounded-md bg-leaf px-5 py-3 font-semibold text-white transition hover:bg-[#27694c]"
                  href={invoiceUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  View invoice
                </a>
              )}
              <button
                className="rounded-md border border-slate-300 px-5 py-3 font-semibold text-ink transition hover:bg-slate-50"
                type="button"
                onClick={resetRegistration}
              >
                Register another learner
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="register" className="bg-white px-4 py-14 shadow-soft sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_0.8fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-leaf">
            Secure registration
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-ink sm:text-4xl">
            Reserve your seat
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
            Register first, then complete a verified Razorpay payment. Your
            confirmation email and invoice are generated by the backend after
            signature verification.
          </p>
        </div>

        <div className="rounded-lg border border-sun/40 bg-gradient-to-br from-[#fff8e8] via-white to-slate-50 p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-500">Limited-time offer</p>
              <div className="mt-2 flex items-end gap-3">
                <p className="text-3xl font-semibold text-ink">
                  INR {price.toLocaleString("en-IN")}
                </p>
                {hasDiscount && (
                  <p className="pb-1 text-lg text-slate-400 line-through">
                    INR {originalPrice.toLocaleString("en-IN")}
                  </p>
                )}
              </div>
              {hasDiscount && (
                <p className="mt-2 text-sm font-medium text-leaf">
                  Save INR {savings.toLocaleString("en-IN")} on registration
                </p>
              )}
            </div>
            <span className="rounded-full bg-sun px-3 py-1 text-sm font-semibold text-ink">
              Offer live
            </span>
          </div>
        </div>

        <form className="space-y-5 lg:col-span-2" onSubmit={onSubmit}>
          <div className="grid gap-5 md:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-ink">Full name</span>
              <input
                required
                className="w-full rounded-md border border-slate-300 bg-white px-4 py-3 outline-none ring-leaf/30 transition focus:ring-4"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-ink">Email</span>
              <input
                required
                type="email"
                className="w-full rounded-md border border-slate-300 bg-white px-4 py-3 outline-none ring-leaf/30 transition focus:ring-4"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-ink">Phone number</span>
              <input
                required
                placeholder="+919876543210"
                className="w-full rounded-md border border-slate-300 bg-white px-4 py-3 outline-none ring-leaf/30 transition focus:ring-4"
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-ink">Course</span>
              <select
                className="w-full rounded-md border border-slate-300 bg-white px-4 py-3 outline-none ring-leaf/30 transition focus:ring-4"
                value={form.course_type}
                onChange={(event) => setForm({ ...form, course_type: event.target.value })}
              >
                {COURSE_OPTIONS.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.label} ({course.subtitle})
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-ink">Experience</span>
              <select
                className="w-full rounded-md border border-slate-300 bg-white px-4 py-3 outline-none ring-leaf/30 transition focus:ring-4"
                value={form.experience}
                onChange={(event) => setForm({ ...form, experience: event.target.value })}
              >
                <option value="beginner">Beginner</option>
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-ink">Preferred timing</span>
              <select
                className="w-full rounded-md border border-slate-300 bg-white px-4 py-3 outline-none ring-leaf/30 transition focus:ring-4"
                value={form.preferred_time}
                onChange={(event) => setForm({ ...form, preferred_time: event.target.value })}
              >
                <option value="weekday-evening">Weekday evening</option>
                <option value="weekend-morning">Weekend morning</option>
                <option value="weekend-evening">Weekend evening</option>
              </select>
            </label>
          </div>

          {error && (
            <div className="rounded-md border border-coral/40 bg-coral/10 px-4 py-3 text-sm text-ink">
              {error}
            </div>
          )}

          {status === "confirmed" ? (
            <div className="rounded-md border border-leaf/30 bg-leaf/10 px-4 py-4">
              <p className="font-semibold text-leaf">Payment confirmed</p>
              {invoiceUrl && (
                <a
                  className="mt-2 inline-block text-sm font-semibold text-ink underline"
                  href={invoiceUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  View invoice
                </a>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              <button
                className="rounded-md bg-ink px-5 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
                type="submit"
                disabled={status === "registering" || status === "paying" || Boolean(student)}
              >
                {status === "registering" ? "Registering..." : student ? "Registered" : "Register"}
              </button>
              {student && (
                <button
                  className="rounded-md bg-leaf px-5 py-3 font-semibold text-white transition hover:bg-[#27694c] disabled:cursor-not-allowed disabled:bg-slate-400"
                  type="button"
                  disabled={status === "paying"}
                  onClick={payNow}
                >
                  {status === "paying" ? "Opening checkout..." : "Pay securely"}
                </button>
              )}
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
