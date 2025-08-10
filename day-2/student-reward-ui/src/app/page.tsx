/* eslint-disable react/no-unescaped-entities */
"use client";

import { useStacksRewards } from "@/hooks/use-stacks-reward";
import { useState } from "react";

export default function RewardsPage() {
  const { userData, balance, loading, connectWallet, disconnectWallet, handleMintTokens, handleBurnTokens, checkAddressBalance } = useStacksRewards();

  const [studentAddress, setStudentAddress] = useState("");
  const [mintAmount, setMintAmount] = useState(10);
  const [burnAmount, setBurnAmount] = useState(10);
  const [checkAddress, setCheckAddress] = useState("");
  const [checkBalance, setCheckBalance] = useState(0);
  const [checking, setChecking] = useState(false);

  const handleCheckBalance = async () => {
    if (!checkAddress) return;

    try {
      setChecking(true);
      const addressBalance = await checkAddressBalance(checkAddress);
      setCheckBalance(addressBalance);
    } catch (error) {
      console.error("Error checking balance:", error);
    } finally {
      setChecking(false);
    }
  };

  const formatAddress = (address: string) => {
    if (!address) return "";
    return `${address.slice(0, 8)}...${address.slice(-8)}`;
  };

  // Fix balance display
  const displayBalance = typeof balance === "number" && !isNaN(balance) ? balance : 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">🎓 Student Reward Token</h1>
          <p className="text-gray-600">Simple blockchain-based reward system for schools</p>
        </div>

        {/* Wallet Connection */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center">👝 Wallet Connection</h2>
          {!userData ? (
            <div className="text-center">
              <p className="text-gray-600 mb-4">Connect your Stacks wallet to interact with the reward system</p>
              <button onClick={connectWallet} className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-medium transition-colors">
                Connect Stacks Wallet
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600">Connected Address:</p>
                <p className="font-mono text-sm bg-gray-100 p-2 rounded border text-gray-800">{formatAddress(userData.profile.stxAddress.testnet)}</p>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-lg font-semibold text-green-600">Balance: {displayBalance} SRT</p>
                  <p className="text-xs text-gray-500">Student Reward Tokens</p>
                </div>
                <button onClick={disconnectWallet} className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded text-sm transition-colors">
                  Disconnect
                </button>
              </div>
            </div>
          )}
        </div>

        {userData && (
          <div className="grid md:grid-cols-2 gap-6">
            {/* Teacher Panel */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center">🍎 Teacher Panel</h2>
              <p className="text-gray-600 mb-4">Mint tokens to reward students for their achievements</p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Student Wallet Address</label>
                  <input
                    type="text"
                    value={studentAddress}
                    onChange={(e) => setStudentAddress(e.target.value)}
                    placeholder="ST1ABC...student"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">Enter the student's Stacks wallet address</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Reward Amount</label>
                  <select value={mintAmount} onChange={(e) => setMintAmount(Number(e.target.value))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                    <option value={5}>5 SRT - Class Participation</option>
                    <option value={10}>10 SRT - Homework Complete</option>
                    <option value={25}>25 SRT - Quiz Excellence</option>
                    <option value={50}>50 SRT - Exam Achievement</option>
                    <option value={100}>100 SRT - Perfect Attendance</option>
                  </select>
                </div>

                <button
                  onClick={() => handleMintTokens(studentAddress, mintAmount)}
                  disabled={loading || !studentAddress.trim()}
                  className="w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white py-3 rounded-lg font-medium transition-colors"
                >
                  {loading ? "Minting Tokens..." : `Mint ${mintAmount} SRT`}
                </button>
              </div>

              <div className="mt-4 p-3 bg-green-50 rounded-lg">
                <p className="text-xs text-green-800">
                  💡 <strong>Tip:</strong> Only the contract owner (teacher) can mint tokens. Students will receive rewards in their connected wallet.
                </p>
              </div>
            </div>

            {/* Student Panel */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center">📚 Student Panel</h2>
              <p className="text-gray-600 mb-4">Redeem your earned tokens for real-world rewards</p>

              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-blue-800">Your Current Balance</p>
                      <p className="text-2xl font-bold text-blue-900">{displayBalance} SRT</p>
                    </div>
                    <div className="text-3xl">🏆</div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Redeem Amount</label>
                  <input
                    type="number"
                    value={burnAmount}
                    onChange={(e) => setBurnAmount(Number(e.target.value))}
                    max={displayBalance}
                    min={1}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 bg-white placeholder-gray-500 focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">Maximum: {displayBalance} SRT</p>
                </div>

                <button
                  onClick={() => handleBurnTokens(burnAmount)}
                  disabled={loading || burnAmount > displayBalance || burnAmount <= 0}
                  className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white py-3 rounded-lg font-medium transition-colors"
                >
                  {loading ? "Redeeming..." : `Redeem ${burnAmount} SRT`}
                </button>

                <div className="bg-orange-50 p-3 rounded-lg">
                  <p className="text-xs text-orange-800 mb-2">
                    🎁 <strong>Redemption Options:</strong>
                  </p>
                  <ul className="text-xs text-orange-700 space-y-1">
                    <li>• 10 SRT = School supplies pack</li>
                    <li>• 25 SRT = Cafeteria lunch voucher</li>
                    <li>• 50 SRT = Book store gift card</li>
                    <li>• 100 SRT = Special recognition certificate</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Balance Checker */}
        <div className="bg-white rounded-lg shadow-md p-6 mt-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center">🔍 Check Any Address Balance</h2>
          <p className="text-gray-600 mb-4">Look up token balance for any Stacks address</p>

          <div className="flex gap-2">
            <input
              type="text"
              value={checkAddress}
              onChange={(e) => setCheckAddress(e.target.value)}
              placeholder="Enter Stacks address (ST1ABC...)"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-gray-900 bg-white placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
            <button onClick={handleCheckBalance} disabled={checking || !checkAddress.trim()} className="bg-purple-500 hover:bg-purple-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg font-medium transition-colors">
              {checking ? "Checking..." : "Check Balance"}
            </button>
          </div>

          {checkBalance > 0 && (
            <div className="mt-4 p-3 bg-purple-50 border border-purple-200 rounded-lg">
              <p className="text-purple-800">
                <strong>Balance:</strong> {checkBalance} SRT
              </p>
              <p className="text-xs text-purple-600 mt-1">Address: {formatAddress(checkAddress)}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-gray-500">
          <p className="text-sm">Built with ❤️ using Stacks Blockchain & Clarity Smart Contracts</p>
        </div>
      </div>
    </div>
  );
}
