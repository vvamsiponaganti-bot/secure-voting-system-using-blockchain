// src/components/AdminPanel.js
import React, { useEffect, useState, useCallback } from "react";

const AdminPanel = ({ account, contract, contractReady, onBack }) => {
  const [candidates, setCandidates] = useState([]);
  const [newCandidate, setNewCandidate] = useState("");
  const [electionActive, setElectionActive] = useState(false);
  const [electionEnded, setElectionEnded] = useState(false);
  const [winner, setWinner] = useState(null);
  const [showResultModal, setShowResultModal] = useState(false);
  const [loading, setLoading] = useState(false);

  // Load candidate list
  const loadCandidates = useCallback(async () => {
    if (!contractReady) return;

    try {
      const list = await contract.methods.getCandidates().call();
      setCandidates(list || []);
    } catch (err) {
      console.error("loadCandidates error:", err);
      setCandidates([]);
    }
  }, [contract, contractReady]);

  // Election status
  const checkStatus = useCallback(async () => {
    if (!contractReady) {
      setElectionActive(false);
      setElectionEnded(false);
      setWinner(null);
      return;
    }

    try {
      const active = await contract.methods.electionActive().call();
      const ended = await contract.methods.electionEnded().call();

      setElectionActive(Boolean(active));
      setElectionEnded(Boolean(ended));

      if (ended) {
        try {
          const res = await contract.methods.getWinner().call();
          setWinner({ name: res[0], votes: res[1] });
        } catch (err) {
          console.warn("getWinner failed:", err);
          setWinner(null);
        }
      } else setWinner(null);

    } catch (err) {
      console.error("checkStatus error:", err);
    }
  }, [contract, contractReady]);

  useEffect(() => {
    loadCandidates();
    checkStatus();
  }, [loadCandidates, checkStatus]);

  // Admin actions
  const addCandidate = async () => {
    if (!newCandidate.trim()) return alert("Enter candidate name.");

    setLoading(true);
    try {
      await contract.methods.addCandidate(newCandidate).send({ from: account });
      setNewCandidate("");
      await loadCandidates();
    } catch (err) {
      console.error("addCandidate error:", err);
      alert("Failed to add candidate.");
    }
    setLoading(false);
  };

  const startElection = async () => {
    setLoading(true);
    try {
      await contract.methods.startElection().send({ from: account });
      checkStatus();
    } catch (err) {
      console.error("startElection error:", err);
      alert("Start election failed.");
    }
    setLoading(false);
  };

  const endElection = async () => {
    setLoading(true);
    try {
      await contract.methods.endElection().send({ from: account });
      checkStatus();
      setShowResultModal(true);
    } catch (err) {
      console.error("endElection error:", err);
      alert("Failed to end election.");
    }
    setLoading(false);
  };

  const resetElection = async () => {
    if (!window.confirm("Reset election? This clears candidates & votes.")) return;

    setLoading(true);
    try {
      await contract.methods.resetElection().send({ from: account });
      await loadCandidates();
      await checkStatus();
      setShowResultModal(false);
    } catch (err) {
      console.error("resetElection error:", err);
      alert("Failed to reset election.");
    }
    setLoading(false);
  };

  return (
    <div style={{ width: "100%", display: "flex", justifyContent: "center", padding: 20 }}>
      <div style={{ width: 560, background: "#fff", borderRadius: 12, padding: 20 }}>
        
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <h2>Admin Panel</h2>
          <button onClick={onBack} style={{ padding: 8, borderRadius: 8 }}>
            ← Home
          </button>
        </div>
        <div style={{ color: "#666", marginTop: 4 }}>Account: {account}</div>

        {/* Contract not ready */}
        {!contractReady && (
          <div style={{ marginTop: 16, padding: 12, background: "#fff6f0", borderRadius: 8 }}>
            Contract not loaded. Check MetaMask network.
          </div>
        )}

        {/* Before election starts */}
        {!electionActive && !electionEnded && (
          <>
            <input
              value={newCandidate}
              onChange={(e) => setNewCandidate(e.target.value)}
              placeholder="Enter candidate name"
              style={{ width: "100%", padding: 10, marginTop: 20, borderRadius: 8 }}
            />

            <button
              onClick={addCandidate}
              disabled={loading}
              style={{ marginTop: 10, width: "100%", padding: 12, borderRadius: 8, background: "#2b8fb3", color: "#fff" }}
            >
              + Add Candidate
            </button>

            <h4 style={{ marginTop: 20 }}>Candidates</h4>
            <div style={{ background: "#f9fffb", padding: 12, borderRadius: 8 }}>
              {candidates.length === 0
                ? <div>No candidates yet.</div>
                : candidates.map((c) => (
                    <div key={c.id} style={{ padding: 6 }}>{c.id}. {c.name}</div>
                  ))}
            </div>

            <button
              onClick={startElection}
              disabled={loading}
              style={{ marginTop: 16, width: "100%", padding: 12, background: "#198754", color: "#fff", borderRadius: 8 }}
            >
              🚀 Start Election
            </button>
          </>
        )}

        {/* During election */}
        {electionActive && (
          <>
            <div style={{ marginTop: 20, fontWeight: 700, color: "#0f8a6a" }}>
              🟢 Election is ACTIVE
            </div>

            <button
              onClick={endElection}
              disabled={loading}
              style={{ marginTop: 16, width: "100%", padding: 12, background: "#ff7043", color: "#fff", borderRadius: 8 }}
            >
              🛑 End Election
            </button>
          </>
        )}

        {/* Election ended */}
        {electionEnded && (
          <>
            <div style={{ marginTop: 20, fontWeight: 700 }}>🏁 Election Ended</div>

            <button
              onClick={() => setShowResultModal(true)}
              style={{ marginTop: 16, width: "100%", padding: 12, background: "#3b82f6", color: "#fff", borderRadius: 8 }}
            >
              📊 View Result
            </button>

            <button
              onClick={resetElection}
              disabled={loading}
              style={{ marginTop: 10, width: "100%", padding: 12, background: "#c53030", color: "#fff", borderRadius: 8 }}
            >
              🔄 Reset Election
            </button>
          </>
        )}
      </div>

      {/* Result modal */}
      {showResultModal && winner && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", justifyContent: "center", alignItems: "center" }}>
          <div style={{ background: "#fff", padding: 20, width: 360, borderRadius: 10 }}>
            <h3>🏆 Winner</h3>
            <div style={{ padding: 10, background: "#f2fff6", borderRadius: 8 }}>
              <div style={{ fontWeight: 700 }}>{winner.name}</div>
              <div>Votes: {winner.votes}</div>
            </div>

            <button
              onClick={() => setShowResultModal(false)}
              style={{ marginTop: 12, width: "100%", padding: 10, background: "#ff6b6b", color: "#fff", borderRadius: 8 }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
