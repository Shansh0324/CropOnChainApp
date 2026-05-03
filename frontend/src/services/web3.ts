/**
 * Web3 Service - Lightweight blockchain interaction layer
 * 
 * Uses ethers/abi for ABI encoding only (no Contract/Provider which break Metro).
 * Read calls go through raw JSON-RPC via fetch().
 * Write calls go through WalletConnect SignClient → MetaMask.
 */
// Direct path import to avoid Metro ESM resolution issues with ethers v6
// @ts-ignore – Metro resolves this fine at runtime
import { AbiCoder, Interface } from "ethers/lib.commonjs/abi/index.js";
import { CONTRACT_ADDRESS, CROP_CONTRACT_ABI, RPC_URL } from "../config/contract";
import { getSignClient } from "../hooks/useWallet";
import { getWalletSession } from "../storage/walletStorage";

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

// ─── Write Functions (via WalletConnect) ───────────────────────────────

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

  const chainId = session.chainId || "eip155:1";

  try {
    const txHash = await client.request({
      topic: session.topic,
      chainId: chainId,
      request: {
        method: "eth_sendTransaction",
        params: [tx],
      },
    });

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
