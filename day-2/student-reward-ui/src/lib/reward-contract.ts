import { STACKS_TESTNET } from "@stacks/network";
import { cvToValue, fetchCallReadOnlyFunction, ResponseCV, uintCV, principalCV } from "@stacks/transactions";

const CONTRACT_ADDRESS = "ST1GVY6A6C8S08Z1REK0BJCP29AFNG476CT6VBK60";
const CONTRACT_NAME = "student-reward-token-1";

export async function getBalance(address: string): Promise<number> {
  try {
    const response = (await fetchCallReadOnlyFunction({
      contractAddress: CONTRACT_ADDRESS,
      contractName: CONTRACT_NAME,
      functionName: "get-balance",
      functionArgs: [principalCV(address)],
      senderAddress: CONTRACT_ADDRESS,
      network: STACKS_TESTNET,
    })) as ResponseCV;

    // The response is (ok uint) so we need to extract the value properly
    if (response.type === "ok") {
      const balanceValue = cvToValue(response.value);
      return parseInt(balanceValue.toString()) || 0;
    } else {
      console.error("Error response:", response);
      return 0;
    }
  } catch (error) {
    console.error("Error fetching balance:", error);
    return 0;
  }
}

export async function getTokenInfo() {
  try {
    const [nameResponse, symbolResponse, decimalsResponse] = await Promise.all([
      fetchCallReadOnlyFunction({
        contractAddress: CONTRACT_ADDRESS,
        contractName: CONTRACT_NAME,
        functionName: "get-name",
        functionArgs: [],
        senderAddress: CONTRACT_ADDRESS,
        network: STACKS_TESTNET,
      }),
      fetchCallReadOnlyFunction({
        contractAddress: CONTRACT_ADDRESS,
        contractName: CONTRACT_NAME,
        functionName: "get-symbol",
        functionArgs: [],
        senderAddress: CONTRACT_ADDRESS,
        network: STACKS_TESTNET,
      }),
      fetchCallReadOnlyFunction({
        contractAddress: CONTRACT_ADDRESS,
        contractName: CONTRACT_NAME,
        functionName: "get-decimals",
        functionArgs: [],
        senderAddress: CONTRACT_ADDRESS,
        network: STACKS_TESTNET,
      }),
    ]);

    return {
      name: cvToValue(nameResponse),
      symbol: cvToValue(symbolResponse),
      decimals: cvToValue(decimalsResponse),
    };
  } catch (error) {
    console.error("Error fetching token info:", error);
    return {
      name: "Student Reward Token",
      symbol: "SRT",
      decimals: 0,
    };
  }
}

export async function mintTokens(studentAddress: string, amount: number) {
  const txOptions = {
    contractAddress: CONTRACT_ADDRESS,
    contractName: CONTRACT_NAME,
    functionName: "mint",
    functionArgs: [principalCV(studentAddress), uintCV(amount)],
  };

  return txOptions;
}

export async function burnTokens(amount: number) {
  const txOptions = {
    contractAddress: CONTRACT_ADDRESS,
    contractName: CONTRACT_NAME,
    functionName: "burn",
    functionArgs: [uintCV(amount)],
  };

  return txOptions;
}
