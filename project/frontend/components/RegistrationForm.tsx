"use client";

import { FormEvent, useState } from "react";
import { Loader2Icon, ShieldCheckIcon } from "lucide-react";
import {
  CreateOrderResponse,
  StudentPayload,
  StudentResponse,
  createOrder,
  registerStudent,
  verifyPayment,
} from "@/lib/api";
import { COURSE_OPTIONS, COURSE_OPTIONS_BY_ID } from "@/lib/courses";
import { Button } from "@/components/ui/button";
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
        theme: { color: "#4d8eff" },
        handler: async (response: RazorpaySuccessResponse) => {
          try {
            await verifyPayment(response);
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
      <section id="register" className="relative px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl relative z-10">
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-surface-container-high/80 p-8 text-center shadow-ambient backdrop-blur-xl sm:p-12 relative">
            <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-transparent via-primary-custom to-transparent" />
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10">
              <ShieldCheckIcon className="h-8 w-8 text-green-400" />
            </div>
            <p className="text-sm font-semibold uppercase tracking-widest text-green-400">
              Payment Verified
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold text-white sm:text-4xl">
              Your seat is confirmed
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-400">
              We have received your payment for {selectedCourse.label}. Your registration is
              complete. An encrypted invoice has been dispatched to your email for privacy.
            </p>

            <div className="mt-10 grid gap-1 rounded-2xl bg-surface-container-highest p-1 text-left sm:grid-cols-2">
              <div className="rounded-xl bg-surface-container-high p-6">
                <p className="text-sm font-medium text-slate-400">Student name</p>
                <p className="mt-1 text-lg font-semibold text-white">{student.name}</p>
              </div>
              <div className="rounded-xl bg-surface-container-high p-6">
                <p className="text-sm font-medium text-slate-400">Course</p>
                <p className="mt-1 text-lg font-semibold text-white">{selectedCourse.label}</p>
              </div>
              <div className="rounded-xl bg-surface-container-high p-6">
                <p className="text-sm font-medium text-slate-400">Email</p>
                <p className="mt-1 text-lg font-semibold text-white">{student.email}</p>
              </div>
              <div className="rounded-xl bg-surface-container-high p-6">
                <p className="text-sm font-medium text-slate-400">Amount paid</p>
                <p className="mt-1 text-lg font-semibold text-white">
                  INR {price.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <button
                className="group relative inline-flex items-center justify-center overflow-hidden rounded-xl bg-surface-container-highest px-6 py-3 font-semibold text-white transition hover:bg-white/5 border border-white/5"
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
    <section id="register" className="relative px-4 py-24 sm:px-6 lg:px-8">
      {/* Background glow specific to the form */}
      <div className="absolute left-1/2 top-1/2 -z-10 h-[600px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-container/10 blur-[140px]" />
      
      <div className="mx-auto grid max-w-6xl gap-16 lg:grid-cols-[1fr_0.8fr]">
        <div className="flex flex-col justify-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary-custom">
            Secure registration
          </p>
          <h2 className="mt-4 font-display text-4xl font-bold text-white sm:text-5xl">
            Reserve your seat. <br />
            <span className="text-slate-400">Join the monolith.</span>
          </h2>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-400">
            Register first, then complete a verified Razorpay payment. Your
            confirmation email and invoice are generated by the backend after
            cryptographic signature verification.
          </p>

          <div className="mt-10 rounded-2xl border border-white/5 bg-surface-container-high/40 p-6 backdrop-blur-md">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-medium text-slate-400 mb-2">Priority Access</p>
                <div className="flex items-end gap-4">
                  <p className="font-display text-4xl font-bold text-white">
                    INR {price.toLocaleString("en-IN")}
                  </p>
                  {hasDiscount && (
                    <p className="pb-1 text-lg text-slate-500 line-through">
                      INR {originalPrice.toLocaleString("en-IN")}
                    </p>
                  )}
                </div>
                {hasDiscount && (
                  <p className="mt-3 inline-flex items-center rounded-full bg-primary-custom/10 px-3 py-1 text-sm font-medium text-primary-custom border border-primary-custom/20">
                    Save INR {savings.toLocaleString("en-IN")} on registration
                  </p>
                )}
              </div>
              <div className="hidden sm:block">
                <span className="inline-flex items-center rounded-full bg-green-500/10 px-4 py-2 text-sm font-semibold text-green-400 border border-green-500/20">
                  <span className="mr-2 h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                  Offer live
                </span>
              </div>
            </div>
          </div>
        </div>

        <form className="relative space-y-6 lg:col-span-1 rounded-3xl border border-white/10 bg-surface-container/60 p-8 shadow-ambient backdrop-blur-xl sm:p-10" onSubmit={onSubmit}>
          <div className="grid gap-6">
            <label className="space-y-3">
              <span className="text-sm font-medium text-slate-300">Full name</span>
              <input
                required
                className="w-full rounded-xl border border-white/5 bg-surface-container-highest px-4 py-3.5 text-white outline-none transition-all placeholder:text-slate-500 hover:bg-white/5 focus:border-primary-custom/50 focus:bg-white/5 focus:ring-1 focus:ring-primary-custom/50"
                value={form.name}
                placeholder="Enter your name"
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
            </label>
            <label className="space-y-3">
              <span className="text-sm font-medium text-slate-300">Email address</span>
              <input
                required
                type="email"
                className="w-full rounded-xl border border-white/5 bg-surface-container-highest px-4 py-3.5 text-white outline-none transition-all placeholder:text-slate-500 hover:bg-white/5 focus:border-primary-custom/50 focus:bg-white/5 focus:ring-1 focus:ring-primary-custom/50"
                value={form.email}
                placeholder="Secure email"
                onChange={(event) => setForm({ ...form, email: event.target.value })}
              />
            </label>
            <label className="space-y-3">
              <span className="text-sm font-medium text-slate-300">Phone number</span>
              <input
                required
                placeholder="+919876543210"
                className="w-full rounded-xl border border-white/5 bg-surface-container-highest px-4 py-3.5 text-white outline-none transition-all placeholder:text-slate-500 hover:bg-white/5 focus:border-primary-custom/50 focus:bg-white/5 focus:ring-1 focus:ring-primary-custom/50"
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
              />
            </label>
            <label className="space-y-3">
              <span className="text-sm font-medium text-slate-300">Course track</span>
              <select
                className="w-full appearance-none rounded-xl border border-white/5 bg-surface-container-highest px-4 py-3.5 text-white outline-none transition-all hover:bg-white/5 focus:border-primary-custom/50 focus:bg-white/5 focus:ring-1 focus:ring-primary-custom/50"
                value={form.course_type}
                onChange={(event) => setForm({ ...form, course_type: event.target.value })}
              >
                {COURSE_OPTIONS.map((course) => (
                  <option key={course.id} value={course.id} className="bg-surface-container text-white">
                    {course.label} ({course.subtitle})
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="space-y-3">
                <span className="text-sm font-medium text-slate-300">Experience</span>
                <select
                  className="w-full appearance-none rounded-xl border border-white/5 bg-surface-container-highest px-4 py-3.5 text-white outline-none transition-all hover:bg-white/5 focus:border-primary-custom/50 focus:bg-white/5 focus:ring-1 focus:ring-primary-custom/50"
                  value={form.experience}
                  onChange={(event) => setForm({ ...form, experience: event.target.value })}
                >
                  <option value="beginner" className="bg-surface-container text-white">Beginner</option>
                </select>
              </label>
              <label className="space-y-3">
                <span className="text-sm font-medium text-slate-300">Cohort timing</span>
                <select
                  className="w-full appearance-none rounded-xl border border-white/5 bg-surface-container-highest px-4 py-3.5 text-white outline-none transition-all hover:bg-white/5 focus:border-primary-custom/50 focus:bg-white/5 focus:ring-1 focus:ring-primary-custom/50"
                  value={form.preferred_time}
                  onChange={(event) => setForm({ ...form, preferred_time: event.target.value })}
                >
                  <option value="weekday-evening" className="bg-surface-container text-white">Weekday eves</option>
                  <option value="weekend-morning" className="bg-surface-container text-white">Weekend am</option>
                  <option value="weekend-evening" className="bg-surface-container text-white">Weekend pm</option>
                </select>
              </label>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <div className="pt-4">
            {status === "confirmed" ? (
              <div className="rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-4 text-center">
                <p className="font-semibold text-green-400">Payment Secured</p>
                <p className="mt-1 text-sm text-slate-300">
                  Your encrypted invoice is on its way.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <Button
                  className="w-full rounded-xl bg-white px-5 py-6 text-base font-semibold text-surface transition hover:bg-slate-200 disabled:bg-white/10 disabled:text-white/40"
                  type="submit"
                  disabled={status === "registering" || status === "paying" || Boolean(student)}
                >
                  {status === "registering" && (
                    <Loader2Icon
                      size={18}
                      strokeWidth={2}
                      className="mr-2 animate-spin"
                    />
                  )}
                  {status === "registering" ? "Encrypting registration..." : student ? "Registration secured" : "Initialize Registration"}
                </Button>
                {student && (
                  <Button
                    className="w-full rounded-xl bg-primary-container px-5 py-6 text-base font-semibold text-white shadow-[0_0_20px_rgba(77,142,255,0.2)] transition hover:bg-primary-container/80 disabled:bg-primary-container/50"
                    type="button"
                    disabled={status === "paying"}
                    onClick={payNow}
                  >
                    {status === "paying" && (
                      <Loader2Icon
                        size={18}
                        strokeWidth={2}
                        className="mr-2 animate-spin"
                      />
                    )}
                    {status === "paying" ? "Establishing connection..." : "Execute Payment"}
                  </Button>
                )}
              </div>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
