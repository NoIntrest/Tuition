"use client";

import { FormEvent, useState, useEffect } from "react";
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

  useEffect(() => {
    const handleSelectCourse = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      setForm((prev) => ({ ...prev, course_type: customEvent.detail }));
    };
    window.addEventListener("selectCourse", handleSelectCourse);
    return () => window.removeEventListener("selectCourse", handleSelectCourse);
  }, []);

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
        theme: { color: "#0056D2" },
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
      <section className="bg-bg-light py-20" id="apply">
        <div className="max-w-3xl mx-auto px-6">
          <div className="bg-white rounded-lg shadow-card border border-border-color p-8 text-center">
            <div className="w-16 h-16 bg-success-bg rounded-full flex items-center justify-center text-success mx-auto mb-6">
              <span className="material-symbols-outlined text-4xl">check_circle</span>
            </div>
            <h2 className="text-3xl font-bold text-text-primary mb-4">
              Registration Successful
            </h2>
            <p className="text-lg text-text-secondary mb-8">
              We have received your payment for <strong>{selectedCourse.label}</strong>. An email confirmation has been sent to <strong>{student.email}</strong>.
            </p>

            <div className="text-left border border-border-color rounded-lg overflow-hidden mb-8">
              <div className="bg-bg-gray px-6 py-4 border-b border-border-color font-semibold text-text-primary">
                Order Summary
              </div>
              <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 bg-white">
                <div>
                  <span className="block text-sm text-text-secondary mb-1">Student Name</span>
                  <span className="font-semibold text-text-primary">{student.name}</span>
                </div>
                <div>
                  <span className="block text-sm text-text-secondary mb-1">Course</span>
                  <span className="font-semibold text-text-primary">{selectedCourse.label}</span>
                </div>
                <div>
                  <span className="block text-sm text-text-secondary mb-1">Email</span>
                  <span className="font-semibold text-text-primary">{student.email}</span>
                </div>
                <div>
                  <span className="block text-sm text-text-secondary mb-1">Amount Paid</span>
                  <span className="font-semibold text-text-primary">INR {price.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>

            <button
              className="btn-secondary"
              type="button"
              onClick={resetRegistration}
            >
              Register Another Student
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-bg-light py-20" id="apply">
      <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row gap-12">
        <div className="flex-1 lg:pr-8">
          <h2 className="text-3xl md:text-4xl font-bold text-text-primary mb-4">Enroll in the Program</h2>
          <p className="text-lg text-text-secondary mb-8">
            Take the first step toward advancing your career. Complete your registration and securely process your payment.
          </p>
          
          <div className="bg-white rounded-lg shadow-card border border-border-color p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-success text-white px-4 py-1 text-sm font-bold rounded-bl-lg">
              Limited Time Offer
            </div>
            <h3 className="text-xl font-semibold text-text-primary mb-4 border-b border-border-color pb-4">Order Summary</h3>
            <div className="flex flex-col gap-2">
              <div className="flex items-end gap-3">
                <span className="text-4xl font-bold text-text-primary">INR {price.toLocaleString("en-IN")}</span>
                {hasDiscount && (
                  <span className="text-xl text-text-secondary line-through mb-1">INR {originalPrice.toLocaleString("en-IN")}</span>
                )}
              </div>
              {hasDiscount && (
                <div className="text-success font-medium">You save INR {savings.toLocaleString("en-IN")}!</div>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1">
          <div className="bg-white rounded-lg shadow-card border border-border-color p-8">
            <h3 className="text-2xl font-bold text-text-primary mb-6">Student Details</h3>
            
            <form className="flex flex-col gap-5" onSubmit={onSubmit}>
              <div>
                <label className="input-label" htmlFor="name">Full name</label>
                <input
                  required
                  className="input-field"
                  id="name"
                  placeholder="Enter your full name"
                  type="text"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  disabled={Boolean(student)}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="input-label" htmlFor="email">Email address</label>
                  <input
                    required
                    className="input-field"
                    id="email"
                    placeholder="user@example.com"
                    type="email"
                    value={form.email}
                    onChange={(event) => setForm({ ...form, email: event.target.value })}
                    disabled={Boolean(student)}
                  />
                </div>
                <div>
                  <label className="input-label" htmlFor="phone">Phone number</label>
                  <input
                    required
                    className="input-field"
                    id="phone"
                    placeholder="+91"
                    type="tel"
                    value={form.phone}
                    onChange={(event) => setForm({ ...form, phone: event.target.value })}
                    disabled={Boolean(student)}
                  />
                </div>
              </div>
              
              <div>
                <label className="input-label" htmlFor="course">Select Course</label>
                <select
                  className="input-field appearance-none bg-no-repeat bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%231F1F1F%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:12px_auto] bg-[position:right_1rem_center] pr-10"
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
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="input-label" htmlFor="experience">Experience Level</label>
                  <select
                    className="input-field appearance-none bg-no-repeat bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%231F1F1F%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:12px_auto] bg-[position:right_1rem_center] pr-10"
                    id="experience"
                    value={form.experience}
                    onChange={(event) => setForm({ ...form, experience: event.target.value })}
                    disabled={Boolean(student)}
                  >
                    <option value="beginner">Beginner</option>
                  </select>
                </div>
                <div>
                  <label className="input-label" htmlFor="timing">Preferred Timing</label>
                  <select
                    className="input-field appearance-none bg-no-repeat bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%231F1F1F%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:12px_auto] bg-[position:right_1rem_center] pr-10"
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
                <div className="bg-error-bg text-error px-4 py-3 rounded-md text-sm font-medium">
                  {error}
                </div>
              )}

              <div className="mt-4">
                {!student ? (
                  <button
                    className="btn-primary w-full flex justify-center items-center gap-2 disabled:opacity-70"
                    type="submit"
                    disabled={status === "registering" || status === "paying"}
                  >
                    {status === "registering" && (
                      <Loader2Icon size={18} strokeWidth={2} className="animate-spin" />
                    )}
                    {status === "registering" ? "Registering..." : "Continue to Payment"}
                  </button>
                ) : (
                  <button
                    className="btn-primary w-full flex justify-center items-center gap-2 disabled:opacity-70 bg-[#0056D2] hover:bg-[#0043A6]"
                    type="button"
                    disabled={status === "paying"}
                    onClick={payNow}
                  >
                    {status === "paying" && (
                      <Loader2Icon size={18} strokeWidth={2} className="animate-spin" />
                    )}
                    {status === "paying" ? "Starting Payment..." : "Pay Securely with Razorpay"}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
