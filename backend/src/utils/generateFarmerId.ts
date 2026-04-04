import crypto from "crypto";

/**
 * Generate a unique Farmer ID from a MetaMask wallet address.
 * Format: FARM-<first 10 chars of SHA256 hash>
 *
 * @param walletAddress - The MetaMask wallet address (0x...)
 * @returns A unique farmer ID string like "FARM-a1b2c3d4e5"
 */
export const generateFarmerId = (walletAddress: string): string => {
  const hash = crypto
    .createHash("sha256")
    .update(walletAddress.toLowerCase())
    .digest("hex");

  return `FARM-${hash.slice(0, 10).toUpperCase()}`;
};
