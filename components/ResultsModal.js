import React from "react";

const ResultsModal = ({ results, onClose }) => {
  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <h2>🏆 Election Results</h2>

        <ul>
          {results.map((c, index) => (
            <li key={index} style={{
              background: "#e4fff3",
              padding: "10px",
              margin: "10px 0",
              borderRadius: "10px"
            }}>
              <strong>{c.name}</strong> — {c.voteCount} votes
            </li>
          ))}
        </ul>

        <button className="close-btn" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
};

export default ResultsModal;
