// src/components/AdminLogin.js
import React, { useState, useEffect } from "react";

/*
Simple admin login:
- If no admin account saved, first sign-up with email+password (saved in localStorage).
- Later sign-in requires same email+password.
This is for local dev only (do NOT use in production).
*/

const AdminLogin = ({ onSuccess, onBack }) => {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [hasAdmin, setHasAdmin] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("adminAccount");
    setHasAdmin(!!saved);
  }, []);

  const signup = () => {
    if (!email || !pass) return alert("Enter email and password");
    const payload = JSON.stringify({ email, pass });
    localStorage.setItem("adminAccount", payload);
    alert("Admin account created. Now sign in.");
    setHasAdmin(true);
    setEmail("");
    setPass("");
  };

  const signin = () => {
    const saved = localStorage.getItem("adminAccount");
    if (!saved) return alert("No admin account. Please sign up first.");
    const obj = JSON.parse(saved);
    if (obj.email === email && obj.pass === pass) {
      onSuccess();
    } else {
      alert("Invalid credentials");
    }
  };

  return (
    <div className="center-card glass">
      <h2>Admin Sign {hasAdmin ? "In" : "Up"}</h2>

      <input className="input" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
      <input className="input" placeholder="Password" type="password" value={pass} onChange={e => setPass(e.target.value)} />

      <div style={{ display: "flex", gap: 12 }}>
        {!hasAdmin ? (
          <button className="btn admin" onClick={signup}>Create Admin</button>
        ) : (
          <button className="btn admin" onClick={signin}>Sign In</button>
        )}

        <button className="btn neutral" onClick={onBack}>Back</button>
      </div>
      <p style={{ marginTop: 12, fontSize: 13, color: "#666" }}>
        Note: Admin credentials are stored locally for development.
      </p>
    </div>
  );
};

export default AdminLogin;
