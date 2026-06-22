"use client";

import { Wallet } from "lucide-react";
import { arbitrumSepolia } from "@/lib/chain";
import {
  useAccount,
  useConnect,
  useDisconnect,
  useSwitchChain,
} from "wagmi";

function shortAddress(address: string) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

export function WalletButton() {
  const { address, chainId, isConnected } = useAccount();
  const { connectors, connect, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain, isPending: isSwitching } = useSwitchChain();

  if (isConnected && chainId !== arbitrumSepolia.id) {
    return (
      <button
        className="wallet wrongNetwork"
        disabled={isSwitching}
        onClick={() => switchChain({ chainId: arbitrumSepolia.id })}
      >
        <Wallet size={17} />
        {isSwitching ? "Switching…" : "Switch to Arbitrum"}
      </button>
    );
  }

  if (isConnected && address) {
    return (
      <button className="wallet connected" onClick={() => disconnect()}>
        <Wallet size={17} />
        {shortAddress(address)}
      </button>
    );
  }

  return (
    <button
      className="wallet"
      disabled={isPending || connectors.length === 0}
      onClick={() => connectors[0] && connect({ connector: connectors[0] })}
    >
      <Wallet size={17} />
      {isPending ? "Connecting…" : "Connect wallet"}
    </button>
  );
}
