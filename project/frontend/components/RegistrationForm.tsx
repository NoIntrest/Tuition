"use client";

import { FormEvent, useState } from "react";
import { Loader2Icon } from "lucide-react";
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
        theme: { color: "#00fbfb" },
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
      <section className="max-w-container-max mx-auto px-margin-lg py-24 border-t border-grid-line" id="apply">
        <div className="flex flex-col gap-8 items-center text-center">
          <div className="text-label-sm font-sans text-primary-fixed tracking-widest uppercase">
            Payment Verified
          </div>
          <h2 className="text-headline-lg font-display uppercase mb-2">
            Your seat is confirmed
          </h2>
          <p className="text-body-md font-sans text-on-surface-variant max-w-2xl">
            We have received your payment for {selectedCourse.label}. Your registration is
            complete, and your confirmation details are shown below. An invoice has been dispatched via email.
          </p>

          <div className="w-full max-w-2xl mt-8 grid grid-cols-1 sm:grid-cols-2 gap-px bg-grid-line border border-grid-line text-left">
            <div className="bg-background-matte p-6 flex flex-col gap-2 group hover:bg-surface transition-colors">
              <span className="text-label-sm font-sans text-text-muted">STUDENT NAME</span>
              <span className="text-body-md font-sans text-primary">{student.name}</span>
            </div>
            <div className="bg-background-matte p-6 flex flex-col gap-2 group hover:bg-surface transition-colors">
              <span className="text-label-sm font-sans text-text-muted">COURSE</span>
              <span className="text-body-md font-sans text-primary">{selectedCourse.label}</span>
            </div>
            <div className="bg-background-matte p-6 flex flex-col gap-2 group hover:bg-surface transition-colors">
              <span className="text-label-sm font-sans text-text-muted">EMAIL</span>
              <span className="text-body-md font-sans text-primary">{student.email}</span>
            </div>
            <div className="bg-background-matte p-6 flex flex-col gap-2 group hover:bg-surface transition-colors">
              <span className="text-label-sm font-sans text-text-muted">AMOUNT PAID</span>
              <span className="text-body-md font-sans text-primary">INR {price.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <button
            className="cta-btn mt-8 px-6 py-4 text-headline-md font-display uppercase flex items-center justify-center gap-3"
            type="button"
            onClick={resetRegistration}
          >
            REGISTER ANOTHER <span className="material-symbols-outlined">restart_alt</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-container-max mx-auto px-margin-lg py-24 border-t border-grid-line" id="apply">
      <div className="flex flex-col lg:flex-row gap-16">
        <div className="flex-1">
          <div className="text-label-sm font-sans text-primary-fixed tracking-widest mb-2 uppercase">Secure registration</div>
          <h2 className="text-headline-lg font-display uppercase mb-6">Reserve your seat</h2>
          <p className="text-body-md font-sans text-on-surface-variant mb-12">
            Register first, then complete a verified Razorpay payment. Your confirmation email and invoice are generated by the backend after signature verification.
          </p>
          <div className="wireframe-border p-8 bg-surface-container-low relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-primary-fixed text-background-matte px-3 py-1 text-label-sm font-sans font-bold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-background-matte animate-pulse"></span> OFFER LIVE
            </div>
            <div className="text-label-sm font-sans text-text-muted mb-4 uppercase border-b border-grid-line pb-2">Limited-time offer</div>
            <div className="flex items-baseline gap-4 mb-2">
              <span className="text-display-hero font-display text-primary-fixed">INR {price.toLocaleString("en-IN")}</span>
              {hasDiscount && (
                <span className="text-headline-md font-display text-text-muted line-through">INR {originalPrice.toLocaleString("en-IN")}</span>
              )}
            </div>
            {hasDiscount && (
              <div className="text-label-sm font-sans text-on-surface-variant">&gt; Save INR {savings.toLocaleString("en-IN")} on registration</div>
            )}
          </div>
        </div>

        <div className="flex-1 wireframe-border bg-background-matte p-8 relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-grid-line"></div>
          <div className="flex justify-between items-center mb-8 border-b border-grid-line pb-4 text-label-sm font-sans text-text-muted">
            <span>TERMINAL_INPUT</span>
            <span className="material-symbols-outlined text-[16px]">lock</span>
          </div>

          <form className="flex flex-col gap-6" onSubmit={onSubmit}>
            <div className="flex flex-col gap-2">
              <label className="text-label-sm font-sans uppercase text-primary" htmlFor="name">Full name</label>
              <input
                required
                className="bg-transparent border-0 border-b border-grid-line focus:ring-0 px-0 py-2 text-body-md font-sans neon-border transition-colors duration-300 placeholder-text-muted text-primary"
                id="name"
                placeholder="_Enter your name"
                type="text"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                disabled={Boolean(student)}
              />
            </div>
            
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex flex-col gap-2 flex-1">
                <label className="text-label-sm font-sans uppercase text-primary" htmlFor="email">Email</label>
                <input
                  required
                  className="bg-transparent border-0 border-b border-grid-line focus:ring-0 px-0 py-2 text-body-md font-sans neon-border transition-colors duration-300 placeholder-text-muted text-primary"
                  id="email"
                  placeholder="_user@domain.com"
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  disabled={Boolean(student)}
                />
              </div>
              <div className="flex flex-col gap-2 flex-1">
                <label className="text-label-sm font-sans uppercase text-primary" htmlFor="phone">Phone number</label>
                <input
                  required
                  className="bg-transparent border-0 border-b border-grid-line focus:ring-0 px-0 py-2 text-body-md font-sans neon-border transition-colors duration-300 placeholder-text-muted text-primary"
                  id="phone"
                  placeholder="_+91..."
                  type="tel"
                  value={form.phone}
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                  disabled={Boolean(student)}
                />
              </div>
            </div>
            
            <div className="flex flex-col gap-2">
              <label className="text-label-sm font-sans uppercase text-primary" htmlFor="course">Course</label>
              <select
                className="bg-surface border-0 border-b border-grid-line focus:ring-0 px-2 py-3 text-body-md font-sans neon-border transition-colors duration-300 text-on-surface appearance-none"
                id="course"
                value={form.course_type}
                onChange={(event) => setForm({ ...form, course_type: event.target.value })}
                disabled={Boolean(student)}
              >
                {COURSE_OPTIONS.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.label} ({course.subtitle})
                  </option>
                ))}
              </select>
            </div>
            
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex flex-col gap-2 flex-1">
                <label className="text-label-sm font-sans uppercase text-primary" htmlFor="experience">Experience</label>
                <select
                  className="bg-surface border-0 border-b border-grid-line focus:ring-0 px-2 py-3 text-body-md font-sans neon-border transition-colors duration-300 text-on-surface appearance-none"
                  id="experience"
                  value={form.experience}
                  onChange={(event) => setForm({ ...form, experience: event.target.value })}
                  disabled={Boolean(student)}
                >
                  <option value="beginner">Beginner</option>
                </select>
              </div>
              <div className="flex flex-col gap-2 flex-1">
                <label className="text-label-sm font-sans uppercase text-primary" htmlFor="timing">Preferred timing</label>
                <select
                  className="bg-surface border-0 border-b border-grid-line focus:ring-0 px-2 py-3 text-body-md font-sans neon-border transition-colors duration-300 text-on-surface appearance-none"
                  id="timing"
                  value={form.preferred_time}
                  onChange={(event) => setForm({ ...form, preferred_time: event.target.value })}
                  disabled={Boolean(student)}
                >
                  <option value="weekday-evening">Weekday evening</option>
                  <option value="weekend-morning">Weekend morning</option>
                  <option value="weekend-evening">Weekend evening</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="border border-error-container bg-error-container/20 px-4 py-3 text-label-sm font-sans text-error">
                &gt; ERROR: {error}
              </div>
            )}

            {!student ? (
              <button
                className="cta-btn mt-4 px-6 py-4 text-headline-md font-display uppercase w-full flex justify-center items-center gap-3 disabled:opacity-50"
                type="submit"
                disabled={status === "registering" || status === "paying"}
              >
                {status === "registering" && (
                  <Loader2Icon size={18} strokeWidth={2} className="mr-2 animate-spin" />
                )}
                {status === "registering" ? "INITIALIZING..." : "REGISTER"}
                <span className="material-symbols-outlined">send</span>
              </button>
            ) : (
              <button
                className="cta-btn mt-4 px-6 py-4 text-headline-md font-display uppercase w-full flex justify-center items-center gap-3 disabled:opacity-50"
                type="button"
                disabled={status === "paying"}
                onClick={payNow}
              >
                {status === "paying" && (
                  <Loader2Icon size={18} strokeWidth={2} className="mr-2 animate-spin" />
                )}
                {status === "paying" ? "ESTABLISHING CONNECTION..." : "PAY SECURELY"}
                <span className="material-symbols-outlined">payments</span>
              </button>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
