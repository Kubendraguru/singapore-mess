import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import {
  Armchair,
  BarChart3,
  CalendarDays,
  ChevronLeft,
  Images,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Receipt,
  Users,
  UtensilsCrossed,
  Wallet,
  X,
} from "lucide-react-native";
import {
  clearStoredToken,
  fetchCurrentAdminApi,
  hydrateSessionConfig,
  type AdminProfile,
  type ApiOrder,
} from "./src/services/api";
import { THEME } from "./src/theme";
import { LoginScreen } from "./src/screens/LoginScreen";
import { DashboardScreen } from "./src/screens/DashboardScreen";
import { TablesScreen, type TableOrderPreset } from "./src/screens/TablesScreen";
import { OrdersScreen } from "./src/screens/OrdersScreen";
import { StaffScreen } from "./src/screens/StaffScreen";
import { AccountsScreen } from "./src/screens/AccountsScreen";
import { FoodsScreen } from "./src/screens/FoodsScreen";
import { ExpensesScreen } from "./src/screens/ExpensesScreen";
import { GalleryReviewsScreen } from "./src/screens/GalleryReviewsScreen";
import { ReportsScreen } from "./src/screens/ReportsScreen";
import { ReceiptModal } from "./src/components/ReceiptModal";

const LOGO = require("./assets/singapore-mess-logo.png");

type ScreenKey =
  | "dashboard"
  | "tables"
  | "orders"
  | "staff"
  | "accounts"
  | "foods"
  | "expenses"
  | "gallery"
  | "reports";

export default function App() {
  const [booting, setBooting] = useState(true);
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [activeScreen, setActiveScreen] = useState<ScreenKey>("dashboard");
  const [orderTab, setOrderTab] = useState<"create" | "online" | "history">("create");
  const [tablePreset, setTablePreset] = useState<TableOrderPreset | null>(null);
  const [printOrder, setPrintOrder] = useState<ApiOrder | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    (async () => {
      const cfg = await hydrateSessionConfig();
      if (cfg.token) {
        try {
          const me = await fetchCurrentAdminApi();
          setAdmin(me.admin);
        } catch {
          await clearStoredToken();
        }
      }
      setBooting(false);
    })();
  }, []);

  const handleLogout = async () => {
    setMoreOpen(false);
    await clearStoredToken();
    setAdmin(null);
    setActiveScreen("dashboard");
  };

  const isSecondaryScreen = [
    "accounts",
    "foods",
    "expenses",
    "gallery",
    "reports",
  ].includes(activeScreen);

  if (booting) {
    return (
      <SafeAreaProvider>
        <View style={styles.boot}>
          <ActivityIndicator size="large" color={THEME.orange} />
          <Text style={styles.bootText}>Starting Singapore Mess Admin…</Text>
        </View>
      </SafeAreaProvider>
    );
  }

  if (!admin) {
    return (
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <LoginScreen onLoginSuccess={(a) => setAdmin(a)} />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        {/* Clean Light Brand Bar */}
        <View style={styles.brandBar}>
          {isSecondaryScreen ? (
            <TouchableOpacity
              onPress={() => setActiveScreen("dashboard")}
              style={styles.backChip}
            >
              <ChevronLeft size={16} color={THEME.orangeDark} />
              <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.brandLeft}>
              <Image source={LOGO} style={styles.brandLogo} />
              <View>
                <Text style={styles.brandName}>Singapore Mess</Text>
                <Text style={styles.brandRole}>{admin.username} · Admin</Text>
              </View>
            </View>
          )}

          <TouchableOpacity
            onPress={() => setMoreOpen(true)}
            style={styles.moreTopBtn}
          >
            <LayoutGrid size={16} color={THEME.orangeDark} />
            <Text style={styles.moreTopText}>Menu</Text>
          </TouchableOpacity>
        </View>

        {/* Active Screen */}
        <View style={{ flex: 1 }}>
          {activeScreen === "dashboard" && (
            <DashboardScreen
              onPrintOrder={(o) => setPrintOrder(o)}
              onGoToOrders={() => {
                setOrderTab("create");
                setActiveScreen("orders");
              }}
              onGoToOnlineOrders={() => {
                setOrderTab("online");
                setActiveScreen("orders");
              }}
              onGoToTables={() => setActiveScreen("tables")}
            />
          )}
          {activeScreen === "tables" && (
            <TablesScreen
              onStartOrderForPreset={(preset) => {
                setTablePreset(preset);
                setOrderTab("create");
                setActiveScreen("orders");
              }}
              onPrintOrder={(o) => setPrintOrder(o)}
            />
          )}
          {activeScreen === "orders" && (
            <OrdersScreen
              initialTab={orderTab}
              tablePreset={tablePreset}
              onPrintOrder={(o) => setPrintOrder(o)}
            />
          )}
          {activeScreen === "staff" && <StaffScreen />}
          {activeScreen === "accounts" && (
            <AccountsScreen onPrintOrder={(o) => setPrintOrder(o)} />
          )}
          {activeScreen === "foods" && <FoodsScreen />}
          {activeScreen === "expenses" && <ExpensesScreen />}
          {activeScreen === "gallery" && <GalleryReviewsScreen />}
          {activeScreen === "reports" && <ReportsScreen />}
        </View>

        {/* Bright White Bottom Tab Bar */}
        <View style={styles.tabBar}>
          <TabBtn
            label="Dashboard"
            active={activeScreen === "dashboard"}
            icon={LayoutDashboard}
            onPress={() => setActiveScreen("dashboard")}
          />
          <TabBtn
            label="Tables"
            active={activeScreen === "tables"}
            icon={Armchair}
            onPress={() => setActiveScreen("tables")}
          />
          <TabBtn
            label="Orders"
            active={activeScreen === "orders"}
            icon={Receipt}
            onPress={() => {
              setOrderTab("create");
              setActiveScreen("orders");
            }}
          />
          <TabBtn
            label="Staff"
            active={activeScreen === "staff"}
            icon={Users}
            onPress={() => setActiveScreen("staff")}
          />
          <TabBtn
            label="More"
            active={isSecondaryScreen || moreOpen}
            icon={LayoutGrid}
            onPress={() => setMoreOpen(true)}
          />
        </View>

        {/* More Admin Modules Sheet */}
        <Modal
          visible={moreOpen}
          animationType="slide"
          transparent
          onRequestClose={() => setMoreOpen(false)}
        >
          <View style={styles.backdrop}>
            <View style={styles.sheet}>
              <View style={styles.sheetHead}>
                <Text style={styles.sheetTitle}>All Admin Tools</Text>
                <TouchableOpacity onPress={() => setMoreOpen(false)}>
                  <X size={20} color={THEME.ink} />
                </TouchableOpacity>
              </View>

              <View style={styles.moreGrid}>
                <MoreTile
                  title="Daily Accounts"
                  sub="IST Date & P&L"
                  icon={CalendarDays}
                  onPress={() => {
                    setMoreOpen(false);
                    setActiveScreen("accounts");
                  }}
                />
                <MoreTile
                  title="Food Menu"
                  sub="Dishes & Prices"
                  icon={UtensilsCrossed}
                  onPress={() => {
                    setMoreOpen(false);
                    setActiveScreen("foods");
                  }}
                />
                <MoreTile
                  title="Expenses"
                  sub="Costs & Presets"
                  icon={Wallet}
                  onPress={() => {
                    setMoreOpen(false);
                    setActiveScreen("expenses");
                  }}
                />
                <MoreTile
                  title="Gallery & Reviews"
                  sub="Photos & Stars"
                  icon={Images}
                  onPress={() => {
                    setMoreOpen(false);
                    setActiveScreen("gallery");
                  }}
                />
                <MoreTile
                  title="Reports & CSV"
                  sub="Charts & Export"
                  icon={BarChart3}
                  onPress={() => {
                    setMoreOpen(false);
                    setActiveScreen("reports");
                  }}
                />
              </View>

              <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
                <LogOut size={16} color={THEME.redText} />
                <Text style={styles.logoutText}>Sign Out ({admin.username})</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Thermal Receipt / AirPrint / PDF Share */}
        <ReceiptModal order={printOrder} onClose={() => setPrintOrder(null)} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function TabBtn({
  label,
  active,
  icon: Icon,
  onPress,
}: {
  label: string;
  active: boolean;
  icon: typeof LayoutDashboard;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.tabBtn} activeOpacity={0.8}>
      <View style={[styles.tabPill, active && styles.tabPillActive]}>
        <Icon size={18} color={active ? THEME.orange : THEME.inkMuted} />
      </View>
      <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function MoreTile({
  title,
  sub,
  icon: Icon,
  onPress,
}: {
  title: string;
  sub: string;
  icon: typeof CalendarDays;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.moreTile} activeOpacity={0.82}>
      <View style={styles.moreIconWrap}>
        <Icon size={18} color={THEME.orangeDark} />
      </View>
      <Text style={styles.moreTitle}>{title}</Text>
      <Text style={styles.moreSub} numberOfLines={1}>
        {sub}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: THEME.card },
  boot: {
    flex: 1,
    backgroundColor: THEME.bg,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  bootText: { fontSize: 13, fontWeight: "700", color: THEME.inkMuted },
  brandBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 9,
    backgroundColor: THEME.card,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  brandLeft: { flexDirection: "row", alignItems: "center", gap: 9 },
  brandLogo: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: "#FAD9C1",
  },
  brandName: { fontSize: 14.5, fontWeight: "900", color: THEME.ink },
  brandRole: { fontSize: 10.5, color: THEME.inkMuted, fontWeight: "600" },
  backChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: THEME.peachTint,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 99,
  },
  backText: { fontSize: 12.5, fontWeight: "800", color: THEME.orangeDark },
  moreTopBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: THEME.peachTint,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 99,
  },
  moreTopText: { fontSize: 12, fontWeight: "800", color: THEME.orangeDark },
  tabBar: {
    flexDirection: "row",
    backgroundColor: THEME.card,
    borderTopWidth: 1,
    borderTopColor: THEME.border,
    paddingTop: 6,
    paddingBottom: 6,
    paddingHorizontal: 6,
  },
  tabBtn: { flex: 1, alignItems: "center", gap: 2 },
  tabPill: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 99,
  },
  tabPillActive: { backgroundColor: THEME.peachTint },
  tabLabel: { fontSize: 10.5, fontWeight: "700", color: THEME.inkMuted },
  tabLabelActive: { color: THEME.orange, fontWeight: "800" },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(17,24,39,0.48)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: THEME.card,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 18,
    paddingBottom: 28,
  },
  sheetHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  sheetTitle: { fontSize: 18, fontWeight: "900", color: THEME.ink },
  moreGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  moreTile: {
    width: "48.3%",
    backgroundColor: THEME.bg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: THEME.border,
    padding: 13,
  },
  moreIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: THEME.peachTint,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  moreTitle: { fontSize: 13.5, fontWeight: "800", color: THEME.ink },
  moreSub: { fontSize: 11, color: THEME.inkMuted, marginTop: 2 },
  logoutBtn: {
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: THEME.redBg,
    borderRadius: 99,
    paddingVertical: 12,
  },
  logoutText: { fontSize: 13, fontWeight: "800", color: THEME.redText },
  urlInput: {
    backgroundColor: THEME.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    color: THEME.ink,
    fontWeight: "600",
  },
});
