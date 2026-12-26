import { useEffect, useState } from "react";
import {
  Armchair,
  BarChart3,
  CalendarDays,
  ExternalLink,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Receipt,
  Users,
  UtensilsCrossed,
  Wallet,
  X,
} from "lucide-react";
import { BRAND_PLACEHOLDER } from "@/data/menuData";
import {
  clearStoredAdminToken,
  fetchCurrentAdminApi,
  type AdminProfile,
  type ApiOrder,
} from "@/services/api";
import { DashboardSection } from "./sections/DashboardSection";
import { AccountsSection } from "./sections/AccountsSection";
import { FoodManagementSection } from "./sections/FoodManagementSection";
import { GalleryManagementSection } from "./sections/GalleryManagementSection";
import { OrderManagementSection } from "./sections/OrderManagementSection";
import { ExpenseManagementSection } from "./sections/ExpenseManagementSection";
import { StaffManagementSection } from "./sections/StaffManagementSection";
import {
  TableManagementSection,
  type TableOrderPreset,
} from "./sections/TableManagementSection";
import { ReviewsModerationSection } from "./sections/ReviewsModerationSection";
import { ReportsSection } from "./sections/ReportsSection";
import { ReceiptPreviewModal } from "./components/ThermalReceipt";

type AdminSectionKey =
  | "dashboard"
  | "accounts"
  | "foods"
  | "gallery"
  | "tables"
  | "orders"
  | "expenses"
  | "staff"
  | "reviews"
  | "reports";

const SIDEBAR_ITEMS: Array<{
  key: AdminSectionKey;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "accounts", label: "Daily Accounts", icon: CalendarDays },
  { key: "foods", label: "Food Management", icon: UtensilsCrossed },
  { key: "gallery", label: "Gallery Management", icon: Images },
  { key: "tables", label: "Table Management", icon: Armchair },
  { key: "orders", label: "Order Management", icon: Receipt },
  { key: "expenses", label: "Expense Management", icon: Wallet },
  { key: "staff", label: "Staff Management", icon: Users },
  { key: "reviews", label: "Customer Reviews", icon: MessageSquareQuote },
  { key: "reports", label: "Reports", icon: BarChart3 },
];

export function AdminDashboard({
  onRequireLogin,
  onBackToWebsite,
  onMenuUpdated,
}: {
  onRequireLogin: () => void;
  onBackToWebsite: () => void;
  onMenuUpdated: () => void;
}) {
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [activeSection, setActiveSection] = useState<AdminSectionKey>("dashboard");
  const [orderTab, setOrderTab] = useState<"create" | "online" | "history">("create");
  const [tableOrderPreset, setTableOrderPreset] =
    useState<TableOrderPreset | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [printOrder, setPrintOrder] = useState<ApiOrder | null>(null);

  useEffect(() => {
    fetchCurrentAdminApi()
      .then((res) => {
        setAdmin(res.admin);
        setAuthChecked(true);
      })
      .catch(() => {
        clearStoredAdminToken();
        onRequireLogin();
      });
  }, [onRequireLogin]);

  const handleLogout = () => {
    clearStoredAdminToken();
    onRequireLogin();
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#180D0A] text-sm text-[var(--color-muted-beige)]">
        Verifying admin session…
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#21130F] text-[var(--color-warm-ivory)]">
      <div className="no-print flex min-h-screen w-full">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[var(--color-border-bronze)] bg-[#180D0A] p-5 lg:flex">
          <div>
            <div className="flex items-center gap-3 border-b border-[var(--color-border-bronze)] pb-4">
              <img
                src={BRAND_PLACEHOLDER.logo}
                alt="Singapore Mess"
                className="h-10 w-10 rounded-full object-contain"
              />
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-black tracking-wider text-[var(--color-warm-ivory)] uppercase">
                  Singapore Mess
                </p>
                <p className="text-[10px] font-bold tracking-[0.2em] text-[var(--color-antique-gold)] uppercase">
                  Admin Console
                </p>
              </div>
            </div>

            <nav aria-label="Admin sidebar navigation" className="mt-5 space-y-1.5">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setActiveSection(item.key)}
                    className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition ${
                      isActive
                        ? "bg-[var(--color-antique-gold)] text-[#180D0A] shadow"
                        : "text-[var(--color-muted-beige)] hover:bg-[#302019] hover:text-[var(--color-warm-ivory)]"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="space-y-2 border-t border-[var(--color-border-bronze)] pt-4">
            <button
              type="button"
              onClick={onBackToWebsite}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--color-border-bronze)] bg-[#21130F] px-3.5 py-2 text-xs font-semibold text-[var(--color-soft-gold)] hover:border-[var(--color-antique-gold)]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Customer Website
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-rose-500/35 bg-rose-950/35 px-3.5 py-2 text-xs font-bold text-rose-200 hover:bg-rose-900/50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </aside>

        {/* Main Panel */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Navigation Bar */}
          <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[var(--color-border-bronze)] bg-[#180D0A]/95 px-5 py-3.5 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen((v) => !v)}
                aria-label="Toggle admin sidebar"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--color-border-bronze)] bg-[#302019] text-[var(--color-warm-ivory)] lg:hidden"
              >
                {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
              <span className="font-display text-sm font-black tracking-wide text-[var(--color-warm-ivory)] sm:text-base">
                {SIDEBAR_ITEMS.find((i) => i.key === activeSection)?.label}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-xs font-bold text-[var(--color-warm-ivory)]">
                  {admin?.name || "Admin"}
                </p>
                <p className="text-[10px] font-semibold tracking-wider text-[var(--color-antique-gold)] uppercase">
                  @{admin?.username}
                </p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-antique-gold)] bg-[#302019] font-display text-xs font-black text-[var(--color-soft-gold)]">
                SM
              </div>
            </div>
          </header>

          {/* Mobile Drawer */}
          {mobileNavOpen && (
            <div className="border-b border-[var(--color-border-bronze)] bg-[#180D0A] p-4 lg:hidden">
              <div className="grid grid-cols-2 gap-2">
                {SIDEBAR_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        setActiveSection(item.key);
                        setMobileNavOpen(false);
                      }}
                      className={`flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold ${
                        activeSection === item.key
                          ? "bg-[var(--color-antique-gold)] text-[#180D0A]"
                          : "border border-[var(--color-border-bronze)] bg-[#302019] text-[var(--color-warm-ivory)]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={onBackToWebsite}
                  className="flex-1 cursor-pointer rounded-xl border border-[var(--color-border-bronze)] py-2 text-xs font-semibold text-[var(--color-soft-gold)]"
                >
                  Website
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex-1 cursor-pointer rounded-xl bg-rose-900/60 py-2 text-xs font-bold text-rose-100"
                >
                  Logout
                </button>
              </div>
            </div>
          )}

          {/* Active Workspace */}
          <main className="flex-1 p-5 sm:p-7">
            {activeSection === "dashboard" && (
              <DashboardSection
                onPrintOrder={(ord) => setPrintOrder(ord)}
                onNavigateTab={(tab) => {
                  if (tab === "online") {
                    setOrderTab("online");
                    setActiveSection("orders");
                  } else {
                    if (tab === "orders") setOrderTab("create");
                    setActiveSection(tab);
                  }
                }}
              />
            )}
            {activeSection === "accounts" && (
              <AccountsSection onPrintOrder={(ord) => setPrintOrder(ord)} />
            )}
            {activeSection === "foods" && (
              <FoodManagementSection onMenuUpdated={onMenuUpdated} />
            )}
            {activeSection === "gallery" && (
              <GalleryManagementSection onGalleryUpdated={onMenuUpdated} />
            )}
            {activeSection === "tables" && (
              <TableManagementSection
                onTakeOrderForPreset={(preset) => {
                  setTableOrderPreset(preset);
                  setOrderTab("create");
                  setActiveSection("orders");
                }}
                onPrintOrder={(ord) => setPrintOrder(ord)}
              />
            )}
            {activeSection === "orders" && (
              <OrderManagementSection
                onPrintOrder={(ord) => setPrintOrder(ord)}
                initialTab={orderTab}
                tablePreset={tableOrderPreset}
              />
            )}
            {activeSection === "expenses" && <ExpenseManagementSection />}
            {activeSection === "staff" && <StaffManagementSection />}
            {activeSection === "reviews" && <ReviewsModerationSection />}
            {activeSection === "reports" && <ReportsSection />}
          </main>
        </div>
      </div>

      {/* Thermal Bill / Receipt Modal + Print-Only Sheet */}
      {printOrder && (
        <ReceiptPreviewModal
          order={printOrder}
          onClose={() => setPrintOrder(null)}
        />
      )}
    </div>
  );
}
