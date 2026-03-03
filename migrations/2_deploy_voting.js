const Voting = artifacts.require("Voting");

module.exports = async function (deployer, network, accounts) {
  console.log("📊 Deploying Voting Contract...");
  console.log("Network:", network);
  console.log("Deployer:", accounts[0]);
  console.log("---");

  // Deploy the Voting contract
  await deployer.deploy(Voting);

  // Get the deployed instance safely
  const votingInstance = await Voting.deployed();

  console.log("✅ Voting contract deployed at address:", votingInstance.address);

  // Example: if you had initialization functions, you could call them here
  // await votingInstance.initializeElection("Election 2025");
};