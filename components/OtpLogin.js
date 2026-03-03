// src/components/OtpLogin.js
import React, { useState } from "react";

const OtpLogin = ({ onSuccess, onBack }) => {
  const [phone, setPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [otp, setOtp] = useState("");

  // Send OTP
  const sendOTP = () => {
    if (!phone || phone.length !== 10) {
      return alert("Enter a valid 10-digit phone number");
    }

    // ❌ removed localStorage restriction
    // The blockchain manages voter registration, not localStorage

    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(code);
    setOtpSent(true);

    alert("Your OTP is: " + code);
  };

  // Verify OTP
  const verifyOTP = () => {
    if (otp !== generatedOtp) {
      return alert("Incorrect OTP.");
    }

    // Simply log in (MetaMask address will determine if user voted)
    onSuccess(phone);
  };

  return (
    <div className="center-card glass">
      <h2>Voter Login (OTP)</h2>

      {!otpSent ? (
        <>
          <input
            className="input"
            placeholder="Mobile number"
            maxLength={10}
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
          />

          <div style={{ display: "flex", gap: 12 }}>
            <button className="btn voter" onClick={sendOTP}>
              Send OTP
            </button>

            <button className="btn neutral" onClick={onBack}>
              Back
            </button>
          </div>
        </>
      ) : (
        <>
          <input
            className="input"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            maxLength={4}
          />

          <div style={{ display: "flex", gap: 12 }}>
            <button className="btn voter" onClick={verifyOTP}>
              Verify
            </button>

            <button
              className="btn neutral"
              onClick={() => {
                setOtp("");
                setOtpSent(false);
              }}
            >
              Resend
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default OtpLogin;
