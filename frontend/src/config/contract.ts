export const CONTRACT_ADDRESS = "0xB6ed24771aFF37Fb1333CaF1fEc71f3f7675cA5F";
export const RPC_URL = "https://volta-rpc.energyweb.org";
export const CHAIN_ID = "eip155:73799"; // Volta Testnet
export const VOLTA_CHAIN_ID_HEX = "0x12047"; // 73799 in hex
export const VOLTA_CHAIN_ID_DECIMAL = 73799;

export const CROP_CONTRACT_ABI = [
  "function registerDrug(uint256 _id, string _name, string _manufacturer, string _batchNumber)",
  "function getDrugDetails(uint256 _id) view returns (string name, string manufacturer, string batchNumber, address owner)",
  "function transferOwnership(uint256 _id, address newOwner)",
  "function transferOwnershipWithName(uint256 _id, address newOwner, string newName)",
  "function drugCount() view returns (uint256)"
];
