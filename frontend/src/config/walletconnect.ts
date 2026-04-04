/**
 * WalletConnect v2 Configuration
 * 
 * IMPORTANT: Replace PROJECT_ID with your own from https://cloud.walletconnect.com
 * 
 * Why this configuration works:
 * - Uses optionalNamespaces instead of requiredNamespaces (more flexible, no deprecation warnings)
 * - Compatible with MetaMask Mobile's WalletConnect implementation
 * - Supports Ethereum mainnet and common testnets
 */
export const WALLETCONNECT_PROJECT_ID = "bad649a75c01c6a20c8084f8cef524f7";

export const WALLETCONNECT_METADATA = {
  name: "CropOnChain",
  description: "Connect your MetaMask wallet to CropOnChain",
  url: "https://croponchain.com", // Update with your actual app URL
  icons: ["https://croponchain.com/icon.png"], // Update with your app icon URL
};

/**
 * Optional namespaces for WalletConnect v2
 * Using optionalNamespaces instead of requiredNamespaces:
 * - Prevents deprecation warnings
 * - More flexible for wallet compatibility
 * - Better UX (wallet can suggest alternatives)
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
    ],
    chains: [
      "eip155:1", // Ethereum Mainnet
      "eip155:5", // Goerli Testnet
      "eip155:11155111", // Sepolia Testnet
    ],
    events: ["accountsChanged", "chainChanged"],
  },
};

/**
 * MetaMask deep link URL
 * This ensures MetaMask Mobile opens automatically when user taps Connect
 */
export const METAMASK_DEEP_LINK = "https://metamask.app.link";
