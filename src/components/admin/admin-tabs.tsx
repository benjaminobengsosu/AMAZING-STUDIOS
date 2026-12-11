"use client";

import { useState, type ReactNode } from "react";
import { PortfolioManager } from "@/components/admin/portfolio-manager";
import { ServicesManager } from "@/components/admin/services-manager";
import { SettingsForm } from "@/components/admin/settings-form";
import { UsersManager } from "@/components/admin/users-manager";
import { VaultManager } from "@/components/admin/vault-manager";
import type { UserRole } from "@/lib/admin-auth";

type TabId = "enquiries" | "settings" | "portfolio" | "services" | "users" | "vault";

type Tab = { id: TabId; label: string; roles: UserRole[] };

const TABS: Tab[] = [
  { id: "enquiries", label: "Enquiries", roles: ["admin"] },
  { id: "settings", label: "Site Settings", roles: ["admin", "editor"] },
  { id: "portfolio", label: "Portfolio", roles: ["admin", "editor"] },
  { id: "services", label: "Services", roles: ["admin", "editor"] },
  { id: "users", label: "Users & Access", roles: ["admin"] },
  { id: "vault", label: "API Key Vault", roles: ["admin"] },
];

export function AdminTabs({
  enquiriesContent,
  userRole,
}: {
  enquiriesContent: ReactNode;
  userRole: UserRole;
}) {
  const visibleTabs = TABS.filter((tab) => tab.roles.includes(userRole));
  const [activeTab, setActiveTab] = useState<TabId>(visibleTabs[0]?.id ?? "settings");

  return (
    <div>
      <div
        role="tablist"
        aria-label="Admin sections"
        className="flex flex-wrap gap-2 border-b border-[#e8e8e8] pb-4"
      >
        {visibleTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-full px-5 py-2.5 font-display text-sm font-semibold transition ${
              activeTab === tab.id
                ? "bg-[#1e88e5] text-white"
                : "border border-[#dddddd] bg-white text-[#333333] hover:border-[#1e88e5] hover:text-[#1e88e5]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {activeTab === "enquiries" && enquiriesContent}
        {activeTab === "settings" && <SettingsForm />}
        {activeTab === "portfolio" && <PortfolioManager />}
        {activeTab === "services" && <ServicesManager />}
        {activeTab === "users" && <UsersManager />}
        {activeTab === "vault" && <VaultManager />}
      </div>
    </div>
  );
}
