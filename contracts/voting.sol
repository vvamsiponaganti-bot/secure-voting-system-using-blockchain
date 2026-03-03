// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract Voting {
    // Owner / admin
    address private _owner;

    struct Candidate {
        uint256 id;
        string name;
        uint256 voteCount;
    }

    struct Voter {
        bool isRegistered;
        bool hasVoted;
        uint256 votedCandidateId;
    }

    // Candidates storage
    Candidate[] private candidates;                 // dynamic array of candidates
    mapping(uint256 => uint256) private idToIndex;  // candidate id -> index in `candidates` array
    uint256 private nextCandidateId = 1;            // incremental id start at 1

    // Voters
    mapping(address => Voter) public voters;
    address[] private registeredVoterAddresses;     // track addresses to allow clearing on reset

    // Election state
    bool private _electionActive = false;
    bool private _electionEnded = false;

    // Events
    event CandidateAdded(uint256 indexed id, string name);
    event ElectionStarted(address indexed by);
    event ElectionEnded(address indexed by);
    event VoterRegistered(address indexed voter);
    event Voted(address indexed voter, uint256 indexed candidateId);
    event ElectionReset(address indexed by);

    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == _owner, "Only owner can call this");
        _;
    }

    modifier electionNotActive() {
        require(!_electionActive, "Election is already active");
        _;
    }

    modifier electionIsActive() {
        require(_electionActive, "Election is not active");
        _;
    }

    constructor() {
        _owner = msg.sender;
    }

    // Expose owner for frontend checks (some apps expect owner(), others admin())
    function owner() public view returns (address) {
        return _owner;
    }

    function admin() public view returns (address) {
        return _owner;
    }

    // Add a candidate (owner only). Cannot add while election is active.
    function addCandidate(string calldata _name) external onlyOwner electionNotActive {
        require(bytes(_name).length > 0, "Candidate name required");

        uint256 id = nextCandidateId++;
        Candidate memory c = Candidate({ id: id, name: _name, voteCount: 0 });
        idToIndex[id] = candidates.length;
        candidates.push(c);

        emit CandidateAdded(id, _name);
    }

    // Return all candidates as struct array
    function getCandidates() external view returns (Candidate[] memory) {
        return candidates;
    }

    // Return candidate IDs array
    function getCandidateIds() external view returns (uint256[] memory) {
        uint256 len = candidates.length;
        uint256[] memory ids = new uint256[](len);
        for (uint256 i = 0; i < len; i++) {
            ids[i] = candidates[i].id;
        }
        return ids;
    }

    // Get a candidate by id (returns id, name, voteCount)
    function getCandidate(uint256 _id) external view returns (uint256, string memory, uint256) {
        require(_id > 0, "Invalid candidate id");
        require(candidates.length > 0, "No candidates");
        uint256 idx = idToIndex[_id];
        // ensure stored id matches (defensive)
        require(candidates[idx].id == _id, "Candidate not found");
        Candidate memory c = candidates[idx];
        return (c.id, c.name, c.voteCount);
    }

    // Register a voter (anyone can call to register themselves)
    function registerVoter() external {
        require(!voters[msg.sender].isRegistered, "Voter already registered");
        voters[msg.sender] = Voter({ isRegistered: true, hasVoted: false, votedCandidateId: 0 });
        registeredVoterAddresses.push(msg.sender);
        emit VoterRegistered(msg.sender);
    }

    // Start election (owner only)
    function startElection() external onlyOwner {
        require(!_electionActive, "Election already started");
        require(candidates.length > 0, "No candidates to start election");
        _electionActive = true;
        _electionEnded = false;
        emit ElectionStarted(msg.sender);
    }

    // End election (owner only)
    function endElection() external onlyOwner electionIsActive {
        _electionActive = false;
        _electionEnded = true;
        emit ElectionEnded(msg.sender);
    }

    // Cast vote for candidate id
    function vote(uint256 _candidateId) external {
        require(_electionActive, "Election is not active");
        require(voters[msg.sender].isRegistered, "You must be registered to vote");
        require(!voters[msg.sender].hasVoted, "You have already voted");
        require(_candidateId > 0, "Invalid candidate id");
        require(candidates.length > 0, "No candidates");

        uint256 idx = idToIndex[_candidateId];
        require(candidates[idx].id == _candidateId, "Candidate not found");

        // record vote
        candidates[idx].voteCount += 1;
        voters[msg.sender].hasVoted = true;
        voters[msg.sender].votedCandidateId = _candidateId;

        emit Voted(msg.sender, _candidateId);
    }

    // Reset election (owner only). Clears candidates and voters and flags.
    // WARNING: This removes all candidates and votes.
    function resetElection() external onlyOwner {
        // clear candidates
        delete candidates;

        // clear mapping idToIndex by re-creating it is not necessary in solidity,
        // but we need to reset nextCandidateId and idToIndex implicitly by new pushes.
        nextCandidateId = 1;

        // clear voters mapping by iterating registered addresses
        for (uint256 i = 0; i < registeredVoterAddresses.length; i++) {
            address vAddr = registeredVoterAddresses[i];
            delete voters[vAddr];
        }
        delete registeredVoterAddresses;

        _electionActive = false;
        _electionEnded = false;

        emit ElectionReset(msg.sender);
    }

    // Check election active
    function electionActive() external view returns (bool) {
        return _electionActive;
    }

    // Check election ended (useful if frontend needs it)
    function electionEnded() external view returns (bool) {
        return _electionEnded;
    }

    // Get winner info (returns winner name and votes). If tie, returns one with highest found.
    function getWinner() external view returns (string memory winnerName, uint256 votes) {
        require(!_electionActive, "Election still active");
        require(candidates.length > 0, "No candidates");

        uint256 topVotes = 0;
        uint256 topIndex = 0;
        bool found = false;
        for (uint256 i = 0; i < candidates.length; i++) {
            if (!found || candidates[i].voteCount > topVotes) {
                topVotes = candidates[i].voteCount;
                topIndex = i;
                found = true;
            }
        }

        return (candidates[topIndex].name, candidates[topIndex].voteCount);
    }
}
