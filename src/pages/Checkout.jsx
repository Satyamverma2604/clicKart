import { useEffect, useRef, useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import Header from "../components/common/Header/Header";

import Footer from "../components/common/Footer/Footer";

import PaymentVerificationLoader from "../components/common/PaymentVerificationLoader";

import { getAddresses, addAddress } from "../api/addressApi";

import { getCart } from "../api/cartApi";

import { createOrder } from "../api/orderApi";

import { createPayment, verifyPayment } from "../api/paymentApi";

import { useAuth } from "../context/useAuth";

import { useToast } from "../components/common/toast/useToast";

import "./Checkout.css";

// ==================== INITIAL ADDRESS ====================

const initialAddress = {
  houseNo: "",
  street: "",
  city: "",
  state: "",
  country: "India",
  postalCode: "",
  addressType: "HOME",
};

// ==================== PAYMENT CONFIGURATION ====================

const MAX_VERIFICATION_ATTEMPTS = 4;

const VERIFICATION_RETRY_DELAY = 2500;

// ==================== DELAY UTILITY ====================

const wait = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

// ==================== LOAD RAZORPAY SDK ====================

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");

    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.async = true;

    script.onload = () => {
      resolve(Boolean(window.Razorpay));
    };

    script.onerror = () => {
      script.remove();

      resolve(false);
    };

    document.body.appendChild(script);
  });
};

// ==================== CHECKOUT COMPONENT ====================

const Checkout = () => {
  const navigate = useNavigate();

  const { isAuthenticated } = useAuth();

  const { success, error } = useToast();

  // ==================== PAYMENT LOCK ====================

  const paymentInProgress = useRef(false);

  // ==================== ADDRESS STATES ====================

  const [addresses, setAddresses] = useState([]);

  const [selectedAddressId, setSelectedAddressId] = useState("");

  const [addressForm, setAddressForm] = useState(initialAddress);

  const [showAddressForm, setShowAddressForm] = useState(false);

  // ==================== CART STATE ====================

  const [cart, setCart] = useState({
    id: null,
    items: [],
    totalAmount: 0,
  });

  // ==================== LOADING STATES ====================

  const [loading, setLoading] = useState(true);

  const [savingAddress, setSavingAddress] = useState(false);

  const [placingOrder, setPlacingOrder] = useState(false);

  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);

  const [pageError, setPageError] = useState("");

  // ==================== FETCH CHECKOUT DATA ====================

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login", {
        replace: true,

        state: {
          from: "/checkout",
        },
      });

      return;
    }

    let cancelled = false;

    const fetchCheckoutData = async () => {
      try {
        const [addressResponse, cartResponse] = await Promise.all([
          getAddresses(),
          getCart(),
        ]);

        if (cancelled) return;

        const fetchedAddresses = addressResponse.data || [];

        const fetchedCart = cartResponse.data;

        setAddresses(fetchedAddresses);

        setCart({
          id: fetchedCart.id,
          items: fetchedCart.items || [],
          totalAmount: fetchedCart.totalAmount || 0,
        });

        if (fetchedAddresses.length > 0) {
          setSelectedAddressId(String(fetchedAddresses[0].id));
        }
      } catch (err) {
        if (cancelled) return;

        if (err.response?.status === 401) {
          setPageError("Your session has expired. Please log in again.");
        } else {
          setPageError(
            err.response?.data?.message || "Unable to load checkout details.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchCheckoutData();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, navigate]);

  // ==================== ADDRESS CHANGE ====================

  const handleAddressChange = (event) => {
    const { name, value } = event.target;

    setAddressForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==================== ADD ADDRESS ====================

  const handleAddAddress = async (event) => {
    event.preventDefault();

    if (savingAddress || placingOrder) return;

    try {
      setSavingAddress(true);

      const response = await addAddress(addressForm);

      const newAddress = response.data;

      setAddresses((previous) => [...previous, newAddress]);

      setSelectedAddressId(String(newAddress.id));

      setAddressForm(initialAddress);

      setShowAddressForm(false);

      success("Delivery address added successfully.");
    } catch (err) {
      error(err.response?.data?.message || "Unable to add delivery address.");
    } finally {
      setSavingAddress(false);
    }
  };

  // ==================== PAYMENT VERIFICATION ====================

  const verifyPaymentWithRetry = async (payload) => {
    for (let attempt = 1; attempt <= MAX_VERIFICATION_ATTEMPTS; attempt++) {
      try {
        const response = await verifyPayment(payload);

        const result = response.data;

        if (result?.status === "PAID") {
          return result;
        }

        if (result?.status !== "PENDING") {
          return result;
        }
      } catch (err) {
        const status = err.response?.status;

        // Do not retry invalid requests or
        // authentication and authorization failures.

        if (status && status < 500 && status !== 429) {
          throw err;
        }

        if (attempt === MAX_VERIFICATION_ATTEMPTS) {
          throw err;
        }
      }

      if (attempt < MAX_VERIFICATION_ATTEMPTS) {
        await wait(VERIFICATION_RETRY_DELAY);
      }
    }

    return {
      status: "PENDING",
    };
  };

  // ==================== PLACE ORDER ====================

  const handlePlaceOrder = async () => {
    // Prevent multiple clicks.

    if (paymentInProgress.current) return;

    if (!selectedAddressId) {
      error("Please select a delivery address.");
      return;
    }

    if (cart.items.length === 0) {
      error("Your cart is empty.");
      return;
    }

    if (savingAddress) {
      error("Please wait until your address is saved.");
      return;
    }

    paymentInProgress.current = true;

    setPlacingOrder(true);

    let orderCreated = false;

    let orderCreationRequested = false;

    let popupOpened = false;

    let callbackStarted = false;

    // ==================== RELEASE PAYMENT LOCK ====================

    const releasePayment = () => {
      paymentInProgress.current = false;

      setPlacingOrder(false);

      setIsVerifyingPayment(false);
    };

    // ==================== REDIRECT TO ORDERS ====================

    const showOrderHistory = (message) => {
      error(message);

      navigate("/my-orders", {
        replace: true,
      });
    };

    try {
      // ==================== LOAD SDK ====================

      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error("Unable to load Razorpay. Please try again.");
      }

      // ==================== CREATE ORDER ====================

      orderCreationRequested = true;

      const orderResponse = await createOrder({
        shippingAddressId: Number(selectedAddressId),
      });

      const order = orderResponse.data;

      orderCreated = true;

      if (!order?.id) {
        throw new Error("Invalid order response.");
      }

      // ==================== CREATE PAYMENT ====================

      const paymentResponse = await createPayment(order.id);

      const payment = paymentResponse.data;

      if (
        !payment?.razorpayOrderId ||
        !payment?.razorpayKeyId ||
        !Number.isFinite(Number(payment.amount)) ||
        Number(payment.amount) <= 0
      ) {
        throw new Error("Unable to initialize payment.");
      }

      // ==================== RAZORPAY OPTIONS ====================

      const options = {
        key: payment.razorpayKeyId,

        amount: Math.round(Number(payment.amount) * 100),

        currency: payment.currency,

        name: "clicKart",

        description: `Payment for Order #${order.id}`,

        order_id: payment.razorpayOrderId,

        theme: {
          color: "#678CD1",
        },

        // ==================== PAYMENT SUCCESS CALLBACK ====================

        handler: async function (razorpayResponse) {
          if (callbackStarted) return;

          callbackStarted = true;

          // Display full-screen verification loader.

          setIsVerifyingPayment(true);

          try {
            const payload = {
              orderId: order.id,

              razorpayOrderId: razorpayResponse.razorpay_order_id,

              razorpayPaymentId: razorpayResponse.razorpay_payment_id,

              razorpaySignature: razorpayResponse.razorpay_signature,
            };

            if (
              !payload.razorpayOrderId ||
              !payload.razorpayPaymentId ||
              !payload.razorpaySignature
            ) {
              showOrderHistory(
                "Payment details are incomplete. Please check your order before paying again.",
              );

              return;
            }

            // Verify payment through backend.

            const result = await verifyPaymentWithRetry(payload);

            // ==================== PAYMENT CONFIRMED ====================

            if (result?.status === "PAID") {
              success("Payment successful! Your order is confirmed.");

              navigate("/", {
                replace: true,
              });

              return;
            }

            // ==================== PAYMENT PENDING ====================

            if (result?.status === "PENDING") {
              showOrderHistory(
                "Payment verification is pending. Please do not pay again until your order is checked.",
              );

              return;
            }

            // ==================== UNCONFIRMED PAYMENT ====================

            showOrderHistory(
              "Payment could not be confirmed. Please check your order before paying again.",
            );
          } catch (verificationError) {
            const message = verificationError.response?.data?.message;

            showOrderHistory(
              message
                ? `${message} Please check your order before paying again.`
                : "Unable to verify your payment at the moment. Please check My Orders.",
            );
          } finally {
            releasePayment();
          }
        },

        // ==================== PAYMENT WINDOW CLOSED ====================

        modal: {
          ondismiss: function () {
            if (callbackStarted) return;

            releasePayment();

            showOrderHistory(
              "Payment window closed. Please check your order before paying again.",
            );
          },
        },
      };

      // ==================== OPEN RAZORPAY ====================

      const razorpay = new window.Razorpay(options);

      // ==================== PAYMENT FAILURE ====================

      razorpay.on("payment.failed", function (response) {
        if (callbackStarted) return;

        error(
          response.error?.description ||
            "Payment failed. You may retry inside Razorpay.",
        );
      });

      popupOpened = true;

      try {
        razorpay.open();
      } catch (openError) {
        popupOpened = false;

        throw openError;
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Unable to initiate payment.";

      if (
        orderCreated ||
        (orderCreationRequested &&
          (!err.response || err.response.status >= 500))
      ) {
        showOrderHistory(
          `${message} Please check your orders before trying again.`,
        );
      } else {
        error(message);
      }
    } finally {
      // Do not release the button while
      // Razorpay checkout is still active.

      if (!popupOpened) {
        releasePayment();
      }
    }
  };

  // ==================== FORMAT CURRENCY ====================

  const formatPrice = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  // ==================== PAYMENT VERIFICATION SCREEN ====================

  if (isVerifyingPayment) {
    return <PaymentVerificationLoader />;
  }

  // ==================== LOADING SCREEN ====================

  if (loading) {
    return (
      <div className="ck-checkout-page">
        <Header />

        <main className="ck-checkout-main">
          <div className="ck-checkout-state">
            <div className="ck-checkout-spinner" />

            <p>Loading checkout details...</p>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  // ==================== ERROR SCREEN ====================

  if (pageError) {
    return (
      <div className="ck-checkout-page">
        <Header />

        <main className="ck-checkout-main">
          <div className="ck-checkout-state ck-checkout-error">
            <h2>Unable to load checkout</h2>

            <p>{pageError}</p>

            <Link to="/cart" className="ck-checkout-button">
              Back to Cart
            </Link>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  // ==================== MAIN CHECKOUT UI ====================

  return (
    <div className="ck-checkout-page">
      <Header />

      <main className="ck-checkout-main">
        {/* PAGE HEADING */}

        <div className="ck-checkout-heading">
          <span className="ck-checkout-eyebrow">Almost there</span>

          <h1>Checkout</h1>

          <p>Confirm your delivery address and review your order.</p>
        </div>

        {/* EMPTY CART */}

        {cart.items.length === 0 ? (
          <section className="ck-checkout-empty">
            <h2>Your cart is empty</h2>

            <p>Add some products before proceeding to checkout.</p>

            <Link to="/products" className="ck-checkout-button">
              Explore Products
            </Link>
          </section>
        ) : (
          <div className="ck-checkout-layout">
            {/* ==================== DELIVERY ADDRESS ==================== */}

            <section className="ck-checkout-address-section">
              <div className="ck-checkout-section-heading">
                <div>
                  <span>01</span>

                  <h2>Delivery Address</h2>
                </div>

                <button
                  type="button"
                  className="ck-checkout-add-button"
                  disabled={placingOrder || savingAddress}
                  onClick={() => setShowAddressForm(!showAddressForm)}
                >
                  {showAddressForm ? "Cancel" : "+ Add Address"}
                </button>
              </div>

              {/* NO SAVED ADDRESS */}

              {addresses.length === 0 && !showAddressForm && (
                <div className="ck-checkout-no-address">
                  <p>You haven't added any delivery addresses yet.</p>

                  <button
                    type="button"
                    className="ck-checkout-button"
                    onClick={() => setShowAddressForm(true)}
                  >
                    Add Delivery Address
                  </button>
                </div>
              )}

              {/* ==================== SAVED ADDRESSES ==================== */}

              {addresses.map((address) => (
                <label
                  key={address.id}
                  className={`ck-address-card ${
                    selectedAddressId === String(address.id) ? "selected" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="selectedAddress"
                    value={address.id}
                    disabled={placingOrder}
                    checked={selectedAddressId === String(address.id)}
                    onChange={() => setSelectedAddressId(String(address.id))}
                  />

                  <div className="ck-address-card-content">
                    <div className="ck-address-card-header">
                      <strong>{address.addressType}</strong>

                      {selectedAddressId === String(address.id) && (
                        <span className="ck-address-selected">Selected</span>
                      )}
                    </div>

                    <p>
                      {address.houseNo}, {address.street}
                    </p>

                    <p>
                      {address.city}, {address.state} - {address.postalCode}
                    </p>

                    <p>{address.country}</p>
                  </div>
                </label>
              ))}

              {/* ==================== ADD ADDRESS FORM ==================== */}

              {showAddressForm && (
                <form
                  className="ck-checkout-address-form"
                  onSubmit={handleAddAddress}
                >
                  <h3>Add New Address</h3>

                  <div className="ck-checkout-form-grid">
                    {/* HOUSE NUMBER */}

                    <div className="ck-checkout-field">
                      <label htmlFor="houseNo">House / Flat Number</label>

                      <input
                        id="houseNo"
                        name="houseNo"
                        value={addressForm.houseNo}
                        onChange={handleAddressChange}
                        placeholder="e.g. Flat 101"
                        maxLength={50}
                        required
                      />
                    </div>

                    {/* STREET */}

                    <div className="ck-checkout-field">
                      <label htmlFor="street">Street / Locality</label>

                      <input
                        id="street"
                        name="street"
                        value={addressForm.street}
                        onChange={handleAddressChange}
                        placeholder="Enter street or locality"
                        maxLength={150}
                        required
                      />
                    </div>

                    {/* CITY */}

                    <div className="ck-checkout-field">
                      <label htmlFor="city">City</label>

                      <input
                        id="city"
                        name="city"
                        value={addressForm.city}
                        onChange={handleAddressChange}
                        placeholder="Enter city"
                        maxLength={100}
                        required
                      />
                    </div>

                    {/* STATE */}

                    <div className="ck-checkout-field">
                      <label htmlFor="state">State</label>

                      <input
                        id="state"
                        name="state"
                        value={addressForm.state}
                        onChange={handleAddressChange}
                        placeholder="Enter state"
                        maxLength={100}
                        required
                      />
                    </div>

                    {/* PIN CODE */}

                    <div className="ck-checkout-field">
                      <label htmlFor="postalCode">PIN Code</label>

                      <input
                        id="postalCode"
                        name="postalCode"
                        value={addressForm.postalCode}
                        onChange={handleAddressChange}
                        placeholder="6-digit PIN code"
                        inputMode="numeric"
                        pattern="[1-9][0-9]{5}"
                        maxLength={6}
                        required
                      />
                    </div>

                    {/* COUNTRY */}

                    <div className="ck-checkout-field">
                      <label htmlFor="country">Country</label>

                      <input
                        id="country"
                        name="country"
                        value={addressForm.country}
                        onChange={handleAddressChange}
                        maxLength={100}
                        required
                      />
                    </div>

                    {/* ADDRESS TYPE */}

                    <div className="ck-checkout-field">
                      <label htmlFor="addressType">Address Type</label>

                      <select
                        id="addressType"
                        name="addressType"
                        value={addressForm.addressType}
                        onChange={handleAddressChange}
                        required
                      >
                        <option value="HOME">Home</option>

                        <option value="WORK">Work</option>

                        <option value="OTHER">Other</option>
                      </select>
                    </div>
                  </div>

                  {/* SAVE ADDRESS */}

                  <button
                    type="submit"
                    className="ck-checkout-button"
                    disabled={savingAddress || placingOrder}
                  >
                    {savingAddress ? "Saving Address..." : "Save Address"}
                  </button>
                </form>
              )}
            </section>

            {/* ==================== ORDER SUMMARY ==================== */}

            <aside className="ck-checkout-summary">
              <h2>Order Summary</h2>

              {/* PRODUCTS */}

              <div className="ck-checkout-products">
                {cart.items.map((item) => (
                  <div className="ck-checkout-product" key={item.id}>
                    <div className="ck-checkout-product-info">
                      <strong>{item.productName}</strong>

                      <span>Quantity: {item.quantity}</span>
                    </div>

                    <strong>{formatPrice(item.totalPrice)}</strong>
                  </div>
                ))}
              </div>

              <div className="ck-checkout-summary-divider" />

              {/* SUBTOTAL */}

              <div className="ck-checkout-summary-row">
                <span>Subtotal</span>

                <strong>{formatPrice(cart.totalAmount)}</strong>
              </div>

              {/* DELIVERY */}

              <div className="ck-checkout-summary-row">
                <span>Delivery</span>

                <strong className="ck-checkout-free">Free</strong>
              </div>

              <div className="ck-checkout-summary-divider" />

              {/* TOTAL */}

              <div className="ck-checkout-summary-total">
                <span>Total</span>

                <strong>{formatPrice(cart.totalAmount)}</strong>
              </div>

              {/* PAYMENT BUTTON */}

              <button
                type="button"
                className="ck-checkout-button ck-place-order-button"
                onClick={handlePlaceOrder}
                disabled={
                  placingOrder ||
                  savingAddress ||
                  isVerifyingPayment ||
                  !selectedAddressId ||
                  addresses.length === 0
                }
              >
                {placingOrder ? "Processing..." : "Place Order & Pay"}
              </button>

              <p className="ck-checkout-secure-note">
                Secure payment powered by Razorpay.
              </p>

              <Link to="/cart" className="ck-checkout-back-link">
                ← Back to Cart
              </Link>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Checkout;
