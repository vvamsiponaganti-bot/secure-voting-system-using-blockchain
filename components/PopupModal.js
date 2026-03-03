// src/components/PopupModal.js
import React from "react";

const PopupModal = ({ open, onClose, title, children }) => {
  if (!open) return null;

  return (
    <div style={overlay}>
      <div style={box}>
        <h3 style={{ marginTop: 0 }}>{title}</h3>
        <div>{children}</div>
        <button style={closeBtn} onClick={onClose}>Close</button>
      </div>
    </div>
  );
};

export default PopupModal;

const overlay = {
  position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)",
  display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999,
  animation: "fadeIn .25s ease"
};

const box = {
  width: 380, background: "#fff", padding: 22, borderRadius: 12, boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
  transform: "scale(1)", animation: "zoomIn .3s ease"
};

const closeBtn = { marginTop: 14, width: "100%", padding: 10, borderRadius: 8, border: "none", background: "#ff6b6b", color: "#fff", cursor: "pointer" };
