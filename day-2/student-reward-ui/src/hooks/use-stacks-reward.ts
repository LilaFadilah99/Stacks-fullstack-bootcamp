import { mintTokens, burnTokens, getBalance } from "@/lib/reward-contract";
import { AppConfig, openContractCall, showConnect, type UserData, UserSession } from "@stacks/connect";
import { PostConditionMode } from "@stacks/transactions";
import { useEffect, useState } from "react";

const appDetails = {
  name: "Student Reward Token",
  icon: "https://cryptologos.cc/logos/stacks-stx-logo.png",
};

const appConfig = new AppConfig(["store_write"]);
const userSession = new UserSession({ appConfig });

export function useStacksRewards() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  function connectWallet() {
    showConnect({
      appDetails,
      onFinish: () => {
        window.location.reload();
      },
      userSession,
    });
  }

  function disconnectWallet() {
    userSession.signUserOut();
    setUserData(null);
    setBalance(0);
  }

  async function handleMintTokens(studentAddress: string, amount: number) {
    if (typeof window === "undefined") return;
    if (!studentAddress || amount <= 0) {
      window.alert("Please enter valid student address and amount");
      return;
    }

    try {
      if (!userData) throw new Error("User not connected");
      setLoading(true);
      const txOptions = await mintTokens(studentAddress, amount);
      await openContractCall({
        ...txOptions,
        appDetails,
        onFinish: (data) => {
          console.log(data);
          window.alert(`Successfully minted ${amount} tokens to student!`);
          // Refresh balance after a short delay
          setTimeout(() => {
            if (userData) {
              loadBalance(userData.profile.stxAddress.testnet);
            }
          }, 2000);
        },
        postConditionMode: PostConditionMode.Allow,
      });
    } catch (_err) {
      const err = _err as Error;
      console.error(err);
      window.alert(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleBurnTokens(amount: number) {
    if (typeof window === "undefined") return;
    if (amount <= 0) {
      window.alert("Please enter valid amount");
      return;
    }
    if (amount > balance) {
      window.alert("Insufficient balance");
      return;
    }

    try {
      if (!userData) throw new Error("User not connected");
      setLoading(true);
      const txOptions = await burnTokens(amount);
      await openContractCall({
        ...txOptions,
        appDetails,
        onFinish: (data) => {
          console.log(data);
          window.alert(`Successfully redeemed ${amount} tokens!`);
          // Refresh balance after a short delay
          setTimeout(() => {
            if (userData) {
              loadBalance(userData.profile.stxAddress.testnet);
            }
          }, 2000);
        },
        postConditionMode: PostConditionMode.Allow,
      });
    } catch (_err) {
      const err = _err as Error;
      console.error(err);
      window.alert(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadBalance(address: string) {
    try {
      console.log("Loading balance for address:", address);
      const userBalance = await getBalance(address);
      console.log("Fetched balance:", userBalance);
      setBalance(userBalance);
    } catch (error) {
      console.error("Error loading balance:", error);
      setBalance(0);
    }
  }

  async function checkAddressBalance(address: string): Promise<number> {
    try {
      return await getBalance(address);
    } catch (error) {
      console.error("Error checking address balance:", error);
      return 0;
    }
  }

  useEffect(() => {
    if (userSession.isSignInPending()) {
      userSession.handlePendingSignIn().then((userData) => {
        setUserData(userData);
      });
    } else if (userSession.isUserSignedIn()) {
      setUserData(userSession.loadUserData());
    }
  }, []);

  useEffect(() => {
    if (userData) {
      const address = userData.profile.stxAddress.testnet;
      console.log("User connected, loading balance for:", address);
      loadBalance(address);
    }
  }, [userData]);

  return {
    userData,
    balance,
    loading,
    connectWallet,
    disconnectWallet,
    handleMintTokens,
    handleBurnTokens,
    loadBalance,
    checkAddressBalance,
  };
}
