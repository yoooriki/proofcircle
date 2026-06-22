"use client";

import {
  ArrowUpRight,
  Check,
  CircleDot,
  Command,
  Gem,
  LayoutGrid,
  Plus,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import { OnchainPanel } from "@/components/OnchainPanel";
import { WalletButton } from "@/components/WalletButton";
import { LiveTasks } from "@/components/LiveTasks";
import { ReputationCard } from "@/components/ReputationCard";
import { LiveCircles } from "@/components/LiveCircles";
import { ReputationNetwork } from "@/components/ReputationNetwork";

export default function Home() {
  const openAction = (action: "circle" | "task") => {
    window.dispatchEvent(
      new CustomEvent("proofcircle:action", { detail: { action } }),
    );
    document
      .getElementById("onchain-actions")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brandMark"><Command size={20} /></span>
          <span>proofcircle</span>
        </div>

        <nav>
          <button className="navItem active"><LayoutGrid size={18} /> Overview</button>
          <button className="navItem"><CircleDot size={18} /> Circles</button>
          <button className="navItem"><Check size={18} /> Tasks</button>
          <button className="navItem"><Gem size={18} /> Reputation</button>
        </nav>

        <div className="sidebarBottom">
          <div className="miniCard">
            <Sparkles size={18} />
            <strong>Your work travels.</strong>
            <p>Every verified contribution builds portable reputation.</p>
          </div>
          <div className="network"><i /> Arbitrum Sepolia</div>
        </div>
      </aside>

      <section className="workspace">
        <header>
          <label className="search">
            <Search size={17} />
            <input placeholder="Search circles, tasks, people…" />
            <kbd>⌘ K</kbd>
          </label>
          <WalletButton />
        </header>

        <div className="content">
          <section className="hero">
            <div>
              <div className="eyebrow">ARBITRUM BUILDERS CIRCLE</div>
              <h1>Reputation earned<br />by <em>doing.</em></h1>
              <p>Coordinate meaningful work, verify it together, and build a contribution record that belongs to you.</p>
              <div className="heroActions">
                <button className="primary" onClick={() => openAction("task")}>
                  <Plus size={18} /> Create a task
                </button>
                <button className="secondary" onClick={() => openAction("circle")}>
                  Start a Circle <ArrowUpRight size={17} />
                </button>
              </div>
            </div>

            <ReputationCard />
          </section>

          <section className="metrics">
            <article>
              <span><Check size={17} /> Verification</span>
              <strong>Peer</strong>
              <small>Threshold approval, not follower count</small>
            </article>
            <article>
              <span><Users size={17} /> Reputation</span>
              <strong>Portable</strong>
              <small>Contribution proofs belong to builders</small>
            </article>
            <article>
              <span><Gem size={17} /> Rewards</span>
              <strong>Escrowed</strong>
              <small>Exact ERC-20 payouts on Arbitrum</small>
            </article>
          </section>

          <OnchainPanel />

          <div className="grid">
            <section className="panel taskPanel">
              <div className="panelHeader">
                <div>
                  <span className="sectionLabel">ACTIVE WORK</span>
                  <h2>Latest onchain tasks</h2>
                </div>
              </div>
              <LiveTasks />
            </section>

            <section className="panel peoplePanel">
              <div className="panelHeader">
                <div>
                  <span className="sectionLabel">COMMUNITIES</span>
                  <h2>Latest Circles</h2>
                </div>
              </div>
              <LiveCircles />
            </section>
          </div>

          <ReputationNetwork />

          <section className="howItWorks">
            <span className="sectionLabel">ONE VERIFIABLE LOOP</span>
            <div>
              <article><b>01</b><strong>Coordinate</strong><span>Publish work inside a trusted Circle.</span></article>
              <article><b>02</b><strong>Verify</strong><span>Peers review proof against a threshold.</span></article>
              <article><b>03</b><strong>Own it</strong><span>Receive the reward and portable attestation.</span></article>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
