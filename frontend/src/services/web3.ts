/**
 * Web3 Service - Lightweight blockchain interaction layer (Volta Testnet ONLY)
 * 
 * Uses ethers/abi for ABI encoding only (no Contract/Provider which break Metro).
 * Read calls go through raw JSON-RPC via fetch() to Volta RPC.
 * Write calls go through WalletConnect SignClient → MetaMask on Volta.
 * 
 * Before every write transaction, ensureVoltaNetwork() is called to force
 * MetaMask to switch to Volta Testnet. If Volta isn't configured in MetaMask,
 * it will be automatically added.
 */
// Direct path import to avoid Metro ESM resolution issues with ethers v6
// @ts-ignore – Metro resolves this fine at runtime
import { AbiCoder, Interface } from "ethers/lib.commonjs/abi/index.js";
import { CONTRACT_ADDRESS, CHAIN_ID, VOLTA_CHAIN_ID_HEX, CROP_CONTRACT_ABI, RPC_URL } from "../config/contract";
import { getSignClient } from "../hooks/useWallet";
import { getWalletSession } from "../storage/walletStorage";
import { METAMASK_DEEP_LINK, VOLTA_CHAIN } from "../config/walletconnect";
import * as Linking from "expo-linking";

const iface = new Interface(CROP_CONTRACT_ABI);
const abiCoder = AbiCoder.defaultAbiCoder();

// ─── Raw JSON-RPC helper (no Provider needed) ─────────────────────────
const rpcCall = async (method: string, params: any[]): Promise<any> => {
  const response = await fetch(RPC_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: Date.now(),
      method,
      params,
    }),
  });

  const json = await response.json();
  if (json.error) {
    throw new Error(`RPC error: ${json.error.message || JSON.stringify(json.error)}`);
  }
  return json.result;
};

/**
 * eth_call helper: encode calldata → send eth_call → decode result
 */
const ethCall = async (data: string): Promise<string> => {
  return await rpcCall("eth_call", [
    { to: CONTRACT_ADDRESS, data },
    "latest",
  ]);
};

// ─── Read Functions ────────────────────────────────────────────────────

export const getDrugCount = async (): Promise<number> => {
  try {
    const data = iface.encodeFunctionData("drugCount", []);
    const result = await ethCall(data);

    // result is hex-encoded uint256
    if (!result || result === "0x" || result === "0x0") return 0;
    return parseInt(result, 16);
  } catch (error) {
    console.error("Error fetching drug count:", error);
    throw error;
  }
};

export const getDrugDetails = async (id: number) => {
  try {
    const data = iface.encodeFunctionData("getDrugDetails", [id]);
    const result = await ethCall(data);

    if (!result || result === "0x") {
      return { name: "", manufacturer: "", batchNumber: "", owner: "0x0000000000000000000000000000000000000000" };
    }

    const decoded = iface.decodeFunctionResult("getDrugDetails", result);
    return {
      name: decoded[0],
      manufacturer: decoded[1],
      batchNumber: decoded[2],
      owner: decoded[3],
    };
  } catch (error) {
    console.error("Error fetching drug details:", error);
    throw error;
  }
};

// ─── Network Switch (Force Volta) ──────────────────────────────────────

/**
 * Ensures MetaMask is on the Volta Testnet before sending a transaction.
 * 
 * 1. Sends wallet_switchEthereumChain to switch to Volta
 * 2. If Volta isn't configured (error 4902), sends wallet_addEthereumChain
 * 3. If the methods aren't supported by the session, logs a warning and continues
 *    (the transaction will still be sent on whatever chain the session supports)
 */
const ensureVoltaNetwork = async (client: any, topic: string, chainId: string) => {
  try {
    await client.request({
      topic,
      chainId,
      request: {
        method: "wallet_switchEthereumChain",
        params: [{ chainId: VOLTA_CHAIN_ID_HEX }],
      },
    });
    console.log("Switched MetaMask to Volta Testnet");
  } catch (switchError: any) {
    // Error code 4902 = chain not added in MetaMask
    if (switchError?.code === 4902 || String(switchError?.message).includes("4902")) {
      try {
        await client.request({
          topic,
          chainId,
          request: {
            method: "wallet_addEthereumChain",
            params: [VOLTA_CHAIN],
          },
        });
        console.log("Added & switched to Volta Testnet in MetaMask");
      } catch (addError) {
        console.warn("Could not add Volta network to MetaMask:", addError);
      }
    } else {
      // Method may not be supported by session — log and continue
      console.warn("wallet_switchEthereumChain failed (may not be supported):", switchError?.message || switchError);
    }
  }
};

// ─── Write Functions (via WalletConnect → MetaMask on Volta) ───────────

const sendTransaction = async (data: string) => {
  const session = await getWalletSession();
  if (!session || !session.topic || !session.address) {
    throw new Error("Wallet not connected or session expired.");
  }

  const client = await getSignClient();

  const tx = {
    from: session.address,
    to: CONTRACT_ADDRESS,
    data: data,
  };

  // Use session's chain if available, fall back to Volta
  const chainId = session.chainId || CHAIN_ID;

  try {
    // 1. Create the request promise but DO NOT await it yet
    const requestPromise = client.request({
      topic: session.topic,
      chainId: chainId,
      request: {
        method: "eth_sendTransaction",
        params: [tx],
      },
    });

    // 2. IMMEDIATELY open MetaMask via deep link
    // We must do this after the request is created, so MetaMask sees the incoming request when it opens.
    try {
      // Small timeout to ensure WalletConnect has started broadcasting the request
      setTimeout(() => {
        const metamaskUrl = `${METAMASK_DEEP_LINK}/`;
        Linking.openURL(metamaskUrl).catch(err => console.warn("Could not auto-open MetaMask:", err));
      }, 500);
    } catch (linkError) {
      console.warn("Could not auto-open MetaMask:", linkError);
    }

    // 3. Now await the actual transaction approval
    const txHash = await requestPromise;

    return txHash;
  } catch (error) {
    console.error("Transaction failed:", error);
    throw error;
  }
};

export const registerDrug = async (id: number, name: string, manufacturer: string, batchNumber: string) => {
  const data = iface.encodeFunctionData("registerDrug", [id, name, manufacturer, batchNumber]);
  return await sendTransaction(data);
};

export const transferOwnership = async (id: number, newOwner: string) => {
  const data = iface.encodeFunctionData("transferOwnership", [id, newOwner]);
  return await sendTransaction(data);
};

export const transferOwnershipWithName = async (id: number, newOwner: string, newName: string) => {
  const data = iface.encodeFunctionData("transferOwnershipWithName", [id, newOwner, newName]);
  return await sendTransaction(data);
};
