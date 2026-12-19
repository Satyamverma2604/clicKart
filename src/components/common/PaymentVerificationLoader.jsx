import { useEffect } from "react";

import "./PaymentVerificationLoader.css";

export default function PaymentVerificationLoader() {

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <div
      className="ck-payment-verification-overlay"
      role="status"
      aria-live="polite"
    >
      <div className="ck-payment-verification-card">

        {/* BRAND */}

        <div className="ck-verification-brand">
          clic<span>Kart</span>
        </div>

        {/* ANIMATED SECURITY ICON */}

        <div
          className="ck-payment-verification-icon"
          aria-hidden="true"
        >
          <div className="ck-payment-verification-spinner" />

          <div className="ck-verification-inner-ring" />

          <svg
            width="38"
            height="38"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect
              x="3"
              y="11"
              width="18"
              height="11"
              rx="2"
            />

            <path d="M7 11V7a5 5 0 0 1 10 0v4" />

            <path d="M12 15v3" />
          </svg>
        </div>

        {/* TITLE */}

        <h2>Verifying Payment</h2>

        <p>
          Please wait while we securely verify your
          payment and confirm your order.
        </p>

        {/* ANIMATED DOTS */}

        <div
          className="ck-verification-dots"
          aria-hidden="true"
        >
          <span />
          <span />
          <span />
        </div>

        {/* WARNING */}

        <div className="ck-verification-warning">
          Please do not refresh or close this page.
        </div>

        {/* FOOTER */}

        <div className="ck-verification-footer">
          Secure payment powered by Razorpay
        </div>

      </div>
    </div>
  );
}