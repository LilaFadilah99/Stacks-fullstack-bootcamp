import { describe, expect, it, beforeEach } from "vitest";
import { Cl } from "@stacks/transactions";

const accounts = simnet.getAccounts();
const address1 = accounts.get("wallet_1")!;
const address2 = accounts.get("wallet_2")!;
const deployer = accounts.get("deployer")!;

describe("Simple Student Reward Token Tests", () => {
  beforeEach(() => {
    // Reset simnet state before each test
    simnet.mineEmptyBlocks(1);
  });

  it("should have correct token metadata", () => {
    const name = simnet.callReadOnlyFn("student-reward-token-1", "get-name", [], deployer);
    const symbol = simnet.callReadOnlyFn("student-reward-token-1", "get-symbol", [], deployer);
    const decimals = simnet.callReadOnlyFn("student-reward-token-1", "get-decimals", [], deployer);

    expect(name.result).toBeOk(Cl.stringAscii("Student Reward Token"));
    expect(symbol.result).toBeOk(Cl.stringAscii("SRT"));
    expect(decimals.result).toBeOk(Cl.uint(0));
  });

  it("should allow owner to mint tokens to students", () => {
    // Owner/teacher mints 50 tokens to student
    const mintResult = simnet.callPublicFn("student-reward-token-1", "mint", [Cl.principal(address2), Cl.uint(50)], deployer);

    expect(mintResult.result).toBeOk(Cl.uint(50));

    // Check student balance
    const balance = simnet.callReadOnlyFn("student-reward-token-1", "get-balance", [Cl.principal(address2)], deployer);
    expect(balance.result).toBeOk(Cl.uint(50));
  });

  it("should prevent non-owners from minting tokens", () => {
    // Non-owner tries to mint tokens
    const mintResult = simnet.callPublicFn(
      "student-reward-token-1",
      "mint",
      [Cl.principal(address2), Cl.uint(50)],
      address1 // address1 is not the owner
    );

    expect(mintResult.result).toBeErr(Cl.uint(100)); // err-owner-only
  });

  it("should allow students to burn tokens for redemption", () => {
    // Setup: Owner mints tokens to student first
    simnet.callPublicFn("student-reward-token-1", "mint", [Cl.principal(address2), Cl.uint(100)], deployer);

    // Student burns 30 tokens
    const burnResult = simnet.callPublicFn("student-reward-token-1", "burn", [Cl.uint(30)], address2);

    expect(burnResult.result).toBeOk(Cl.uint(30));

    // Check remaining balance
    const balance = simnet.callReadOnlyFn("student-reward-token-1", "get-balance", [Cl.principal(address2)], deployer);
    expect(balance.result).toBeOk(Cl.uint(70)); // 100 - 30 = 70
  });

  it("should prevent burning more tokens than balance", () => {
    // Setup: Give student only 20 tokens
    simnet.callPublicFn("student-reward-token-1", "mint", [Cl.principal(address2), Cl.uint(20)], deployer);

    // Student tries to burn 50 tokens (more than balance)
    const burnResult = simnet.callPublicFn("student-reward-token-1", "burn", [Cl.uint(50)], address2);

    expect(burnResult.result).toBeErr(Cl.uint(101)); // err-insufficient-balance
  });

  it("should check balance correctly for any user", () => {
    // Mint tokens to different users
    simnet.callPublicFn("student-reward-token-1", "mint", [Cl.principal(address1), Cl.uint(25)], deployer);
    simnet.callPublicFn("student-reward-token-1", "mint", [Cl.principal(address2), Cl.uint(75)], deployer);

    // Check balances
    const balance1 = simnet.callReadOnlyFn("student-reward-token-1", "get-balance", [Cl.principal(address1)], deployer);
    const balance2 = simnet.callReadOnlyFn("student-reward-token-1", "get-balance", [Cl.principal(address2)], deployer);

    expect(balance1.result).toBeOk(Cl.uint(25));
    expect(balance2.result).toBeOk(Cl.uint(75));
  });

  it("should get my balance correctly", () => {
    // Mint tokens to address1
    simnet.callPublicFn("student-reward-token-1", "mint", [Cl.principal(address1), Cl.uint(100)], deployer);

    // address1 checks their own balance
    const myBalance = simnet.callReadOnlyFn("student-reward-token-1", "get-my-balance", [], address1);

    expect(myBalance.result).toBeOk(Cl.uint(100));
  });

  it("should prevent minting zero tokens", () => {
    // Try to mint 0 tokens
    const mintResult = simnet.callPublicFn("student-reward-token-1", "mint", [Cl.principal(address2), Cl.uint(0)], deployer);
    expect(mintResult.result).toBeErr(Cl.uint(102)); // err-invalid-amount
  });

  it("should prevent burning zero tokens", () => {
    // Setup: Give student some tokens first
    simnet.callPublicFn("student-reward-token-1", "mint", [Cl.principal(address2), Cl.uint(50)], deployer);

    // Try to burn 0 tokens
    const burnResult = simnet.callPublicFn("student-reward-token-1", "burn", [Cl.uint(0)], address2);
    expect(burnResult.result).toBeErr(Cl.uint(102)); // err-invalid-amount
  });

  it("should have zero balance initially", () => {
    // Check balance of address that never received tokens
    const balance = simnet.callReadOnlyFn("student-reward-token-1", "get-balance", [Cl.principal(address1)], deployer);
    expect(balance.result).toBeOk(Cl.uint(0));
  });
});
