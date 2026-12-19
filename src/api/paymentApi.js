import axiosInstance from "./axiosInstance";

// ==================== CREATE PAYMENT ====================

export const createPayment = (orderId) =>
  axiosInstance.post("/payments/create", {
    orderId,
  });

// ==================== VERIFY PAYMENT ====================

export const verifyPayment = (paymentData) =>
  axiosInstance.post("/payments/verify", paymentData, {
    timeout: 20000,
  });
