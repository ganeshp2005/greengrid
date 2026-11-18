const hre = require("hardhat");

async function main() {
  const GreenGrid = await hre.ethers.getContractFactory("GreenGrid");
  const greengrid = await GreenGrid.deploy();

  await greengrid.waitForDeployment();
  const address = await greengrid.getAddress();

  console.log(`GreenGrid smart contract deployed successfully to: ${address}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
