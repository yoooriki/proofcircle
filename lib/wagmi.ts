"use client";

import { createConfig, http } from "wagmi";
import { injected } from "@wagmi/core";
import { arbitrumSepolia } from "@/lib/chain";

export const wagmiConfig = createConfig({
  chains: [arbitrumSepolia],
  connectors: [injected()],
  transports: {
    [arbitrumSepolia.id]: http(
      arbitrumSepolia.rpcUrls.default.http[0],
    ),
  },
  ssr: true,
});
