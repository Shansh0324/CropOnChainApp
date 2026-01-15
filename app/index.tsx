import { useRouter } from "expo-router";
import { useEffect } from "react";
import { useWallet } from "../src/hooks/useWallet";

export default function Index() {
  const router = useRouter();
  const { isConnected, isInitializing } = useWallet();

  useEffect(() => {
    if (isInitializing) return;

    if (isConnected) {
      router.replace("/home");
    } else {
      router.replace("/get-started");
    }
  }, [isConnected, isInitializing, router]);

  return null;
}

