/**
 * WalletConnect v2 Configuration — Volta Testnet ONLY
 * 
 * IMPORTANT: Replace PROJECT_ID with your own from https://cloud.walletconnect.com
 * 
 * This configuration forces ALL wallet interactions to the Volta Testnet.
 * No mainnet references exist anywhere in this file.
 */
export const WALLETCONNECT_PROJECT_ID = "bad649a75c01c6a20c8084f8cef524f7";

export const WALLETCONNECT_METADATA = {
  name: "CropOnChain",
  description: "Connect your MetaMask wallet to CropOnChain",
  url: "https://croponchain.com",
  icons: ["https://croponchain.com/icon.png"],
};

/**
 * Volta Testnet chain definition
 * Used for wallet_addEthereumChain if MetaMask doesn't have Volta configured.
 */
export const VOLTA_CHAIN = {
  chainId: "0x12047", // 73799 in hex
  chainName: "Volta Testnet",
  rpcUrls: ["https://volta-rpc.energyweb.org"],
  nativeCurrency: {
    name: "Volta",
    symbol: "VT",
    decimals: 18,
  },
  blockExplorerUrls: ["https://volta-explorer.energyweb.org"],
};

/**
 * Optional namespaces for WalletConnect v2
 * 
 * ONLY Volta Testnet (eip155:73799) is listed.
 * wallet_switchEthereumChain and wallet_addEthereumChain are included
 * so we can force MetaMask to switch to Volta before transactions.
 */
export const WALLETCONNECT_OPTIONAL_NAMESPACES = {
  eip155: {
    methods: [
      "eth_sendTransaction",
      "eth_signTransaction",
      "personal_sign",
      "eth_sign",
      "eth_signTypedData",
      "eth_signTypedData_v4",
      "wallet_switchEthereumChain",
      "wallet_addEthereumChain",
    ],
    chains: [
      "eip155:73799", // Volta Testnet — the ONLY chain
    ],
    events: ["accountsChanged", "chainChanged"],
  },
};

/**
 * MetaMask deep link URL
 * This ensures MetaMask Mobile opens automatically when user taps Connect
 */
export const METAMASK_DEEP_LINK = "https://metamask.app.link";
