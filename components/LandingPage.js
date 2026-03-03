// src/components/LandingPage.js
import React from "react";

const LandingPage = ({ onEnterAdmin, onEnterVoter }) => {
  return (
    <main className="landing">
      <div className="landing-card glass">
        <h1 className="landing-title">Welcome to the Voting DApp</h1>
        <p className="landing-desc">Choose a role to continue — Admin (email) or Voter (OTP).</p>
        <div className="landing-actions">
          <button className="btn admin" onClick={onEnterAdmin}>Enter as Admin</button>
          <button className="btn voter" onClick={onEnterVoter}>Enter as Voter</button>
        </div>
        <p className="foot-note">Connect MetaMask to your local RPC (Ganache) for blockchain actions.</p>
      </div>
    </main>
  );
};

export default LandingPage;
