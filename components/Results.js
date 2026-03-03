import React, { useEffect, useState, useCallback } from "react";

function Results({ contract }) {
  const [candidates, setCandidates] = useState([]);
  const [winner, setWinner] = useState("");
  const [totalVotes, setTotalVotes] = useState(0);
  const [loading, setLoading] = useState(true);

  // ✅ Wrap in useCallback so it's safe to use in useEffect deps
  const fetchResults = useCallback(async () => {
    if (!contract) return;

    try {
      const ids = await contract.methods.getCandidateIds().call();
      const arr = [];
      let top = { name: "", votes: 0 };
      let total = 0;

      for (let i = 0; i < ids.length; i++) {
        const c = await contract.methods.getCandidate(ids[i]).call();
        const cand = { id: c[0], name: c[1], votes: Number(c[2]) };
        arr.push(cand);
        total += cand.votes;
        if (cand.votes > top.votes) top = cand;
      }

      setCandidates(arr);
      setWinner(top.name || "No votes yet");
      setTotalVotes(total);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching results:", err);
    }
  }, [contract]); // ✅ dependency: contract

  // 🔁 Auto-refresh results every 5 seconds
  useEffect(() => {
    fetchResults();
    const interval = setInterval(fetchResults, 5000);
    return () => clearInterval(interval);
  }, [fetchResults]); // ✅ include it now safely

  if (loading) {
    return <div className="text-center text-gray-600 py-4">Loading election results...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto bg-white p-6 rounded-lg shadow-md mt-6">
      <h2 className="text-2xl font-bold mb-4 text-center">📊 Live Election Results</h2>

      {candidates.length === 0 ? (
        <p className="text-center text-gray-500">No candidates found.</p>
      ) : (
        <table className="min-w-full border border-gray-300 rounded-md">
          <thead>
            <tr className="bg-gray-100">
              <th className="py-2 px-4 border-b text-left">Candidate</th>
              <th className="py-2 px-4 border-b text-right">Votes</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((c, index) => (
              <tr key={index} className="text-center">
                <td className="py-2 px-4 border-b text-left font-medium">{c.name}</td>
                <td className="py-2 px-4 border-b text-right">{c.votes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="mt-4 text-center">
        <h3 className="text-xl font-semibold text-green-600">🏆 Winner: {winner}</h3>
        <p className="text-gray-600 mt-1">🧮 Total Votes Cast: {totalVotes}</p>
      </div>
    </div>
  );
}

export default Results;
