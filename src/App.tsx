import { useState } from "react";
import PaymentForm from "./components/payment-form";

const App = () => {
  const [amount, setAmount] = useState<number | "">("");

  const handleAmountChange = (value: number | "") => {
    setAmount(value);
  };

  return (
    <div style={{ maxWidth: "400px", margin: "0 auto", padding: "20px" }}>
      <h2>Stripe Payment Demo</h2>

      {/* Amount input */}
      <div style={{ marginBottom: "12px" }}>
        <label>
          Amount (INR):
          <input
            type="number"
            min="1"
            value={amount}
            onChange={(e) =>
              handleAmountChange(
                e.target.value === "" ? "" : Number(e.target.value)
              )
            }
            placeholder="Enter amount"
            style={{ marginLeft: "8px", padding: "4px 6px" }}
          />
        </label>
      </div>

      <PaymentForm amount={amount} />
    </div>
  );
};

export default App;
