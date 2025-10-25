import { CardElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { useState } from "react";

interface PaymentFormProps {
  amount: number | "";
}

const PaymentForm = ({ amount }: PaymentFormProps) => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);

  const paymentHandler = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate amount before processing
    if (!amount || amount <= 0) {
      alert("Please enter a valid amount");
      return;
    }
    if (!stripe || !elements) return;

    setLoading(true);
    try {
      const response = await fetch(
        "/.netlify/functions/create-payment-intent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ amount: Number(amount) * 100 }),
        }
      );

      // Check if response is ok
      if (!response.ok) {
        const errorText = await response.text();
        console.error("Server error:", errorText);
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();

      if (!data.paymentIntent || !data.paymentIntent.client_secret) {
        throw new Error("Invalid response from server");
      }

      const {
        paymentIntent: { client_secret },
      } = data;

      const paymentResult = await stripe.confirmCardPayment(client_secret, {
        payment_method: {
          card: elements.getElement(CardElement)!,
          billing_details: {
            name: "Guest",
            email: "guest@example.com",
            phone: "+1234567890",
            address: {
              line1: "1234 Elm St",
              line2: "Apt 101",
              city: "Sample City",
              state: "CA",
              postal_code: "41323",
              country: "US",
            },
          },
        },
      });

      if (paymentResult.error) {
        alert(paymentResult.error.message);
      } else if (paymentResult.paymentIntent.status === "succeeded") {
        alert(`Payment of ₹${amount} Successful!`);
      }
    } catch (error) {
      console.error("Payment error:", error);
      alert(
        `Payment failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "400px", margin: "0 auto" }}>
      <h2>Credit Card Payment:</h2>
      {amount && (
        <p style={{ marginBottom: "12px" }}>Amount to pay: ₹{amount}</p>
      )}
      <form onSubmit={paymentHandler}>
        <CardElement options={{ hidePostalCode: true }} />
        <button
          type="submit"
          disabled={loading || !amount || !stripe}
          style={{
            marginTop: "12px",
            padding: "10px 14px",
            backgroundColor: "#3f3f3f",
            color: "white",
            opacity: !amount || !stripe ? 0.5 : 1,
            cursor: !amount || !stripe ? "not-allowed" : "pointer",
          }}
        >
          {loading
            ? "Processing..."
            : amount
            ? `Pay ₹${amount}`
            : "Enter Amount"}
        </button>
      </form>
    </div>
  );
};

export default PaymentForm;
