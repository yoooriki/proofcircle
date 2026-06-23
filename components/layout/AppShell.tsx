"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CircleDot,
  Command,
  FlaskConical,
  LayoutGrid,
  Network,
  Trophy,
  UserRound,
} from "lucide-react";
import { WalletButton } from "@/components/WalletButton";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/circles", label: "Circles", icon: CircleDot },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/graph", label: "Graph", icon: Network },
  { href: "/profile/me", label: "Profile", icon: UserRound },
  { href: "/demo", label: "Demo", icon: FlaskConical },
];

export function AppShell({
  children,
  title,
  eyebrow,
}: {
  children: React.ReactNode;
  title: string;
  eyebrow?: string;
}) {
  const pathname = usePathname();

  return (
    <main className="productShell">
      <aside className="productSidebar">
        <Link className="brand" href="/">
          <span className="brandMark"><Command size={20} /></span>
          <span>proofcircle</span>
        </Link>
        <nav className="productNav">
          {links.map(({ href, label, icon: Icon }) => {
            const active =
              pathname === href ||
              (href !== "/dashboard" && pathname.startsWith(`${href}/`));
            return (
              <Link className={active ? "active" : ""} href={href} key={href}>
                <Icon size={17} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="sidebarProtocol">
          <i />
          Arbitrum Sepolia
        </div>
      </aside>
      <section className="productWorkspace">
        <header className="productHeader">
          <div>
            {eyebrow && <span className="sectionLabel">{eyebrow}</span>}
            <h1>{title}</h1>
          </div>
          <WalletButton />
        </header>
        <div className="productContent">{children}</div>
      </section>
    </main>
  );
}
