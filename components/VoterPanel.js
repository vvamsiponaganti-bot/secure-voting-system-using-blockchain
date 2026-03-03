// src/components/VoterPanel.js
import React, { useEffect, useState, useCallback } from "react";

const VoterPanel = ({ account, contract, contractReady, voterPhone, onBack }) => {
  const [candidates, setCandidates] = useState([]);
  const [registered, setRegistered] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const [electionActive, setElectionActive] = useState(false);
  const [electionEnded, setElectionEnded] = useState(false);
  const [winner, setWinner] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);

  // Load candidates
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

  // Load voter state
  const loadVoterState = useCallback(async () => {
    if (!contractReady || !account) return;

    try {
      const v = await contract.methods.voters(account).call();
      setRegistered(Boolean(v.isRegistered));
      setHasVoted(Boolean(v.hasVoted));
    } catch (err) {
      console.error("loadVoterState error:", err);
    }
  }, [contract, contractReady, account]);

  // Election status
  const checkElectionStatus = useCallback(async () => {
    if (!contractReady) return;

    try {
      const active = await contract.methods.electionActive().call();
      const ended = await contract.methods.electionEnded().call();

      setElectionActive(Boolean(active));
      setElectionEnded(Boolean(ended));

      if (ended) {
        const res = await contract.methods.getWinner().call();
        setWinner({ name: res[0], votes: res[1] });
      }
    } catch (err) {
      console.error("checkElectionStatus error:", err);
    }
  }, [contract, contractReady]);

  useEffect(() => {
    loadCandidates();
    loadVoterState();
    checkElectionStatus();
  }, [loadCandidates, loadVoterState, checkElectionStatus]);

  // Register voter
  const register = async () => {
    if (!contractReady) return;

    setLoading(true);
    try {
      await contract.methods.registerVoter().send({ from: account });
      loadVoterState();
      alert("Registered successfully!");
    } catch (err) {
      console.error("register error:", err);
      alert("Registration failed.");
    }
    setLoading(false);
  };

  // Cast vote
  const vote = async (candidateId) => {
    if (!contractReady) return;

    setLoading(true);
    try {
      await contract.methods.vote(candidateId).send({ from: account });
      loadVoterState();
      alert("Vote cast successfully!");
    } catch (err) {
      console.error("vote error:", err);
      alert("Voting failed.");
    }
    setLoading(false);
  };

  return (
    <div style={{ width: "100%", display: "flex", justifyContent: "center", padding: 20 }}>
      <div style={{ width: 560, background: "#fff", padding: 20, borderRadius: 12 }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <h2>Voter Panel</h2>
          <button onClick={onBack} style={{ padding: 8, borderRadius: 8 }}>← Home</button>
        </div>
        <div style={{ color: "#666" }}>Account: {account}</div>
        <div style={{ color: "#666" }}>Phone: {voterPhone}</div>

        {/* Contract not ready */}
        {!contractReady && (
          <div style={{ marginTop: 16, padding: 12, background: "#fff6f0", borderRadius: 8 }}>
            Contract not loaded. Check MetaMask.
          </div>
        )}

        {/* Before election */}
        {!electionActive && !electionEnded && (
          <div style={{ marginTop: 16, padding: 12, background: "#eef6ff", borderRadius: 8 }}>
            Waiting for admin to start election...
          </div>
        )}

        {/* Registration */}
        {contractReady && electionActive && !registered && (
          <>
            <p style={{ marginTop: 20 }}>You must register before voting.</p>
            <button
              onClick={register}
              disabled={loading}
              style={{ width: "100%", padding: 12, background: "#06b6d4", color: "#fff", borderRadius: 8 }}
            >
              Register to Vote
            </button>
          </>
        )}

        {/* Voting */}
        {electionActive && registered && !hasVoted && (
          <>
            <h4 style={{ marginTop: 20 }}>Candidates</h4>
            <div style={{ background: "#f9fffb", padding: 12, borderRadius: 8, maxHeight: 250, overflowY: "auto" }}>
              {candidates.map((c) => (
                <div key={c.id} style={{ display: "flex", justifyContent: "space-between", padding: 8 }}>
                  <div>{c.id}. {c.name}</div>
                  <button
                    onClick={() => vote(c.id)}
                    disabled={loading}
                    style={{ padding: "8px 12px", background: "#4f46e5", color: "#fff", borderRadius: 8 }}
                  >
                    Vote
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {/* After voting */}
        {hasVoted && (
          <div style={{ marginTop: 16, padding: 12, background: "#f0fff4", borderRadius: 8 }}>
            You have already voted.
          </div>
        )}

        {/* Election ended */}
        {electionEnded && winner && (
          <>
            <div style={{ marginTop: 20 }}>
              <strong>Election Ended</strong>
              <div style={{ padding: 12, background: "#f3fff6", borderRadius: 8, marginTop: 8 }}>
                <div style={{ fontSize: 18 }}>{winner.name}</div>
                <div>Votes: {winner.votes}</div>
              </div>
            </div>

            <button
              onClick={() => setShowResultModal(true)}
              style={{ marginTop: 12, width: "100%", padding: 12, background: "#3b82f6", color: "#fff", borderRadius: 8 }}
            >
              View Result Popup
            </button>
          </>
        )}
      </div>

      {/* Winner Modal */}
      {showResultModal && winner && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", justifyContent: "center", alignItems: "center" }}>
          <div style={{ width: 360, background: "#fff", padding: 20, borderRadius: 10 }}>
            <h3>🏆 Election Result</h3>
            <div style={{ background: "#f3fff6", padding: 12, borderRadius: 8 }}>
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

export default VoterPanel;
