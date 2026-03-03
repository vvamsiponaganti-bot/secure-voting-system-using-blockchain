// src/App.js
import React, { useEffect, useState, useCallback } from "react";
import Web3 from "web3";
import "./App.css";

import Header from "./components/Header";
import LandingPage from "./components/LandingPage";
import AdminLogin from "./components/AdminLogin";
import OtpLogin from "./components/OtpLogin";
import AdminPanel from "./components/AdminPanel";
import VoterPanel from "./components/VoterPanel";
import Voting from "./contracts/Voting.json";

export default function App() {
  const [contract, setContract] = useState(null);
  const [account, setAccount] = useState("");
  const [route, setRoute] = useState("home"); 
  const [voterPhone, setVoterPhone] = useState(null);

  // Connect Web3 + Load Contract
  const connectWeb3 = useCallback(async () => {
    if (!window.ethereum) {
      console.warn("MetaMask not detected.");
      return;
    }

    try {
      const w3 = new Web3(window.ethereum);
      const accounts = await w3.eth.requestAccounts();
      setAccount(accounts[0] || "");

      const netId = await w3.eth.net.getId();
      const deployed = Voting.networks[netId];

      if (deployed && deployed.address) {
        const instance = new w3.eth.Contract(Voting.abi, deployed.address);
        setContract(instance);
      } else {
        console.warn("Voting contract not deployed on this network:", netId);
        setContract(null);
      }
    } catch (err) {
      console.error("connectWeb3 error:", err);
      setContract(null);
    }
  }, []);

  useEffect(() => {
    connectWeb3();

    if (window.ethereum) {
      window.ethereum.on("accountsChanged", () => {
        window.location.reload();
      });
    }
  }, [connectWeb3]);

  // Navigation
  const goHome = () => setRoute("home");
  const enterAdminLogin = () => setRoute("admin-login");
  const enterVoterLogin = () => setRoute("voter-login");
  const handleAdminSuccess = () => setRoute("admin-panel");
  const handleVoterSuccess = (phone) => {
    setVoterPhone(phone);
    setRoute("voter-panel");
  };

  const contractReady = Boolean(contract);

  return (
    <div className="theme-glass">
      <Header account={account} />
      <div className="app-container">

        {route === "home" && (
          <LandingPage 
            onEnterAdmin={enterAdminLogin} 
            onEnterVoter={enterVoterLogin} 
          />
        )}

        {route === "admin-login" && (
          <AdminLogin 
            onSuccess={handleAdminSuccess} 
            onBack={goHome} 
          />
        )}

        {route === "voter-login" && (
          <OtpLogin 
            onSuccess={handleVoterSuccess} 
            onBack={goHome}
          />
        )}

        {route === "admin-panel" && (
          <AdminPanel
            account={account}
            contract={contract}
            contractReady={contractReady}
            onBack={goHome}
          />
        )}

        {route === "voter-panel" && (
          <VoterPanel
            account={account}
            contract={contract}
            contractReady={contractReady}
            voterPhone={voterPhone}
            onBack={goHome}
          />
        )}

      </div>
    </div>
  );
}
