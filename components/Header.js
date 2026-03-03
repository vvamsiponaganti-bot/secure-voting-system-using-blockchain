// src/components/Header.js
import React from "react";

const Header = ({ account }) => {
  return (
    <header className="site-header">
      <div className="site-left">
        <div className="logo">🗳️</div>
        <div>
          <div className="site-title">BLOCKCHAIN VOTING</div>
          <div className="site-sub">Decentralized • Transparent • Secure</div>
        </div>
      </div>

      <div className="site-right">
        <div className="account">
          {account ? account.substring(0, 6) + "..." + account.slice(-4) : "Not connected"}
        </div>
      </div>
    </header>
  );
};

export default Header;
