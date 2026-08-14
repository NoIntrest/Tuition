export default function TermsPage() {
  return (
    <main className="flex-grow bg-bg-light py-20">
      <div className="max-w-4xl mx-auto px-6">
        <h1 className="text-4xl font-bold text-text-primary mb-8">Terms of Service</h1>
        <div className="prose prose-blue max-w-none text-text-secondary">
          <p className="mb-4">Last updated: August 2026</p>
          
          <h2 className="text-2xl font-bold text-text-primary mt-8 mb-4">1. Acceptance of Terms</h2>
          <p className="mb-4">
            By accessing or using our services, you agree to be bound by these Terms of Service. If you disagree with any part of the terms, you may not access our services.
          </p>

          <h2 className="text-2xl font-bold text-text-primary mt-8 mb-4">2. Course Registration and Payment</h2>
          <p className="mb-4">
            All course registrations are subject to availability. Payments are processed securely via Razorpay. We reserve the right to refuse or cancel your order if fraud or an unauthorized or illegal transaction is suspected.
          </p>

          <h2 className="text-2xl font-bold text-text-primary mt-8 mb-4">3. Refunds and Cancellations</h2>
          <p className="mb-4">
            Refund requests must be submitted within 7 days of the course start date. After this period, no refunds will be issued. We reserve the right to cancel or reschedule courses due to unforeseen circumstances, in which case a full refund will be provided.
          </p>

          <h2 className="text-2xl font-bold text-text-primary mt-8 mb-4">4. Intellectual Property</h2>
          <p className="mb-4">
            All course materials, including but not limited to videos, text, code snippets, and presentations, are the intellectual property of TT Bootcamp Inc. You may not distribute, modify, or reproduce these materials without our explicit permission.
          </p>

          <h2 className="text-2xl font-bold text-text-primary mt-8 mb-4">5. Contact Us</h2>
          <p className="mb-4">
            If you have any questions about these Terms, please contact us at contact@example.com.
          </p>
        </div>
      </div>
    </main>
  );
}
