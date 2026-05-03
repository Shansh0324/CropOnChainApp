export const CONTRACT_ADDRESS = "0x0000000000000000000000000000000000000000"; // Replace with actual deployed contract address
export const RPC_URL = "https://volta-rpc.energyweb.org"; // Ensure this matches your network

export const CROP_CONTRACT_ABI = [
  "function registerDrug(uint256 _id, string _name, string _manufacturer, string _batchNumber)",
  "function getDrugDetails(uint256 _id) view returns (string name, string manufacturer, string batchNumber, address owner)",
  "function transferOwnership(uint256 _id, address newOwner)",
  "function transferOwnershipWithName(uint256 _id, address newOwner, string newName)",
  "function drugCount() view returns (uint256)"
];
