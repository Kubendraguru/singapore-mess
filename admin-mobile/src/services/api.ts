import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

export const DEFAULT_API_BASE_URL = "https://singapore-mess-api.onrender.com";

const TOKEN_KEY = "singapore_mess_admin_token";
const API_URL_KEY = "singapore_mess_api_base_url_v2";

let cachedToken: string | null = null;
let cachedBaseUrl: string = DEFAULT_API_BASE_URL;

async function storageGet(key: string): Promise<string | null> {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    return window.localStorage.getItem(key);
  }
  return SecureStore.getItemAsync(key);
}

async function storageSet(key: string, val: string): Promise<void> {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    window.localStorage.setItem(key, val);
    return;
  }
  await SecureStore.setItemAsync(key, val);
}

async function storageDel(key: string): Promise<void> {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    window.localStorage.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export async function hydrateSessionConfig(): Promise<{
  token: string | null;
  baseUrl: string;
}> {
  try {
    const [t, u] = await Promise.all([storageGet(TOKEN_KEY), storageGet(API_URL_KEY)]);
    cachedToken = t || null;
    if (u && u.trim()) {
      cachedBaseUrl = u.trim().replace(/\/+$/, "");
    }
  } catch {
    // Fallback to in-memory defaults
  }
  return { token: cachedToken, baseUrl: cachedBaseUrl };
}

export function getApiBaseUrl(): string {
  return cachedBaseUrl;
}

export async function setApiBaseUrl(url: string): Promise<string> {
  const clean = url.trim().replace(/\/+$/, "") || DEFAULT_API_BASE_URL;
  cachedBaseUrl = clean;
  try {
    await storageSet(API_URL_KEY, clean);
  } catch {
    // ignore
  }
  return clean;
}

export async function setStoredToken(token: string) {
  cachedToken = token;
  try {
    await storageSet(TOKEN_KEY, token);
  } catch {
    // ignore
  }
}

export async function clearStoredToken() {
  cachedToken = null;
  try {
    await storageDel(TOKEN_KEY);
  } catch {
    // ignore
  }
}

export function resolveImageUrl(path?: string | null): string {
  if (!path) return "";
  const raw = String(path).trim();
  if (!raw) return "";
  if (raw.startsWith("data:") || raw.startsWith("file:")) return raw;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(raw)) {
    return raw.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i, cachedBaseUrl);
  }
  if (/^https?:\/\//i.test(raw)) return raw;
  return `${cachedBaseUrl}${raw.startsWith("/") ? "" : "/"}${raw}`;
}

export interface AdminProfile {
  id: string;
  username: string;
  name: string;
  role: string;
  lastLoginAt?: string | null;
}

export interface ApiFood {
  id: string;
  _id?: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  price: number;
  currency: string;
  category: string;
  image: string;
  isAvailable?: boolean;
  isSignature?: boolean;
}

export interface OrderSnapshotItem {
  foodId?: string | null;
  name: string;
  category: string;
  unitPrice: number;
  quantity: number;
  itemTotal: number;
  isCustom?: boolean;
  seatCode?: string;
}

export interface ApiOrder {
  _id: string;
  orderNumber: string;
  items: OrderSnapshotItem[];
  grandTotal: number;
  customerName: string;
  customerPhone: string;
  deliveryAddress?: string;
  orderSource?: "Admin POS" | "Customer Online";
  orderType: "Dine-in" | "Takeaway" | "Delivery";
  paymentMethod: "Cash" | "UPI" | "Card";
  paymentStatus: "Paid" | "Pending" | "Refunded" | "Cancelled";
  status: "Completed" | "Preparing" | "Cancelled";
  istDate: string;
  seatLabel?: string;
  tableNumbers?: number[];
  seatCodes?: string[];
  combinedGroupId?: string;
  notes?: string;
  createdAt: string;
}

export interface ApiTable {
  _id: string;
  tableNumber: number;
  label: string;
  chairCount: number;
  section: string;
  status: "Available" | "Occupied" | "Combined" | "Reserved";
  combinedGroupId?: string | null;
  combinedLabel?: string;
  notes?: string;
}

export interface ApiStaff {
  _id: string;
  name: string;
  phone: string;
  role: string;
  monthlySalary: number;
  shift: "Full Day" | "Morning" | "Evening" | "Night";
  status: "Active" | "On Leave" | "Inactive";
  joiningDate: string;
  notes?: string;
  lastSalaryPaidDate?: string;
  lastSalaryPaidAmount?: number;
  totalPaidAllTime?: number;
}

export interface ApiExpense {
  _id: string;
  name: string;
  category: string;
  amount: number;
  expenseDate: string;
  istDate: string;
  description?: string;
}

export interface ExpensePreset {
  name: string;
  category: string;
  suggestedAmount: number;
  group: string;
  description: string;
}

export interface ApiGalleryPhoto {
  _id: string;
  title: string;
  tag: string;
  spanSize: "featured" | "wide" | "standard";
  image: string;
  isActive: boolean;
  sortOrder: number;
}

export interface ApiReview {
  _id?: string;
  id?: string;
  name: string;
  handle: string;
  dish?: string;
  rating: number;
  message?: string;
  text?: string;
  status?: "pending" | "approved" | "hidden";
  submittedAt?: string;
  istDate?: string;
}

export interface DashboardPeriodSummary {
  startDateKey: string;
  endDateKey: string;
  paidSales: number;
  totalExpenses: number;
  netResult: number;
  netStatus: "Profit" | "Loss" | "Break-even";
  totalOrders: number;
  paidOrders: number;
}

export interface DashboardOverviewResponse {
  timezone: string;
  todayDateKey: string;
  today: DashboardPeriodSummary;
  week: DashboardPeriodSummary;
  month: DashboardPeriodSummary;
  customerOnlinePendingCount?: number;
  pendingReviewsCount?: number;
  bestSellingFoods: Array<{
    name: string;
    category: string;
    quantitySold: number;
    revenue: number;
  }>;
  recentOrders: ApiOrder[];
  charts: {
    dailySeries: Array<{
      date: string;
      label: string;
      sales: number;
      expenses: number;
      net: number;
      orders: number;
    }>;
    weeklySeries: Array<{
      label: string;
      sales: number;
      expenses: number;
      net: number;
    }>;
    monthlySeries: Array<{
      label: string;
      sales: number;
      expenses: number;
      net: number;
    }>;
    expenseByCategory: Array<{
      category: string;
      total: number;
    }>;
  };
}

export interface AccountsReportResponse {
  timezone?: string;
  mode: string;
  startDateKey: string;
  endDateKey: string;
  summary: {
    totalOrders: number;
    paidOrders: number;
    pendingOrders: number;
    cancelledOrRefundedOrders: number;
    paidSales: number;
    pendingAmount: number;
    totalExpenses: number;
    netResult: number;
    netStatus: "Profit" | "Loss" | "Break-even";
  };
  paymentDetails: Array<{ method: string; amount: number; count: number }>;
  foodWiseSales: Array<{ name: string; category: string; unitPrice: number; quantity: number; revenue: number }>;
  calendarDays: Array<{
    date: string;
    paidSales: number;
    expenses: number;
    netResult: number;
    netStatus: string;
    totalOrders: number;
    paidOrders: number;
  }>;
  orders: ApiOrder[];
  expenses: ApiExpense[];
}

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
  requireAuth = false
): Promise<T> {
  const headers = new Headers(options.headers || {});
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  if (!isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (requireAuth) {
    if (!cachedToken) {
      throw new Error("AUTH_REQUIRED");
    }
    headers.set("Authorization", `Bearer ${cachedToken}`);
  }

  const res = await fetch(`${cachedBaseUrl}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (res.status === 401 && requireAuth) {
    await clearStoredToken();
    throw new Error(data.message || "Session expired. Please sign in again.");
  }

  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }

  return data as T;
}

// Auth
export function loginAdminApi(username: string, password: string) {
  return requestJson<{ token: string; admin: AdminProfile }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export function fetchCurrentAdminApi() {
  return requestJson<{ admin: AdminProfile }>("/api/auth/me", {}, true);
}

// Dashboard & Accounts
export function fetchDashboardOverview() {
  return requestJson<DashboardOverviewResponse>("/api/admin/dashboard", {}, true);
}

export function fetchAccountsReport(params: {
  mode: "daily" | "weekly" | "monthly" | "custom";
  date?: string;
  month?: string;
  startDate?: string;
  endDate?: string;
}) {
  const qs = new URLSearchParams();
  qs.set("mode", params.mode);
  if (params.date) qs.set("date", params.date);
  if (params.month) qs.set("month", params.month);
  if (params.startDate) qs.set("startDate", params.startDate);
  if (params.endDate) qs.set("endDate", params.endDate);
  return requestJson<AccountsReportResponse>(`/api/admin/accounts?${qs.toString()}`, {}, true);
}

// Tables & Chairs
export function fetchAdminTables() {
  return requestJson<{
    tables: ApiTable[];
    sections: string[];
    statuses: string[];
    activeOrders: ApiOrder[];
    summary: {
      totalTables: number;
      totalChairs: number;
      availableTables: number;
      occupiedOrCombined: number;
      combinedGroups: number;
    };
  }>("/api/admin/tables", {}, true);
}

export function createAdminTable(payload: {
  tableNumber?: number;
  label?: string;
  chairCount?: number;
  section?: string;
  notes?: string;
}) {
  return requestJson<{ table: ApiTable }>(
    "/api/admin/tables",
    { method: "POST", body: JSON.stringify(payload) },
    true
  );
}

export function updateAdminTable(
  id: string,
  payload: Partial<{
    tableNumber: number;
    label: string;
    chairCount: number;
    section: string;
    status: string;
    notes: string;
  }>
) {
  return requestJson<{ table: ApiTable }>(
    `/api/admin/tables/${id}`,
    { method: "PUT", body: JSON.stringify(payload) },
    true
  );
}

export function deleteAdminTable(id: string) {
  return requestJson<{ message: string }>(`/api/admin/tables/${id}`, { method: "DELETE" }, true);
}

export function combineAdminTables(payload: { tableIds: string[]; customLabel?: string }) {
  return requestJson<{
    message: string;
    combinedGroupId: string;
    combinedLabel: string;
    tables: ApiTable[];
  }>("/api/admin/tables/combine", { method: "POST", body: JSON.stringify(payload) }, true);
}

export function splitAdminTables(payload: { combinedGroupId: string }) {
  return requestJson<{ message: string; tables: ApiTable[] }>(
    "/api/admin/tables/split",
    { method: "POST", body: JSON.stringify(payload) },
    true
  );
}

// Foods
export function fetchAdminFoods(params?: {
  search?: string;
  category?: string;
  availability?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.search) qs.set("search", params.search);
  if (params?.category && params.category !== "All") qs.set("category", params.category);
  if (params?.availability && params.availability !== "all") {
    qs.set("availability", params.availability);
  }
  return requestJson<{ foods: ApiFood[]; categories: string[] }>(
    `/api/admin/foods?${qs.toString()}`,
    {},
    true
  );
}

export function createAdminFood(formData: FormData) {
  return requestJson<{ food: ApiFood }>(
    "/api/admin/foods",
    { method: "POST", body: formData },
    true
  );
}

export function updateAdminFood(id: string, formData: FormData) {
  return requestJson<{ food: ApiFood }>(
    `/api/admin/foods/${id}`,
    { method: "PUT", body: formData },
    true
  );
}

export function toggleFoodAvailability(id: string, isAvailable: boolean) {
  return requestJson<{ food: ApiFood }>(
    `/api/admin/foods/${id}/availability`,
    { method: "PATCH", body: JSON.stringify({ isAvailable }) },
    true
  );
}

export function deleteAdminFood(id: string) {
  return requestJson<{ message: string }>(`/api/admin/foods/${id}`, { method: "DELETE" }, true);
}

// Orders
export function fetchAdminOrders(params?: {
  orderSource?: string;
  search?: string;
  limit?: number;
}) {
  const qs = new URLSearchParams();
  if (params?.orderSource) qs.set("orderSource", params.orderSource);
  if (params?.search) qs.set("search", params.search);
  if (params?.limit) qs.set("limit", String(params.limit));
  return requestJson<{
    orders: ApiOrder[];
    onlineTotalCount?: number;
    onlinePendingCount?: number;
  }>(`/api/admin/orders?${qs.toString()}`, {}, true);
}

export function createAdminOrder(payload: {
  items: Array<{
    foodId?: string | null;
    name?: string;
    category?: string;
    unitPrice?: number;
    quantity: number;
    isCustom?: boolean;
    seatCode?: string;
  }>;
  customerName?: string;
  customerPhone?: string;
  orderType: "Dine-in" | "Takeaway" | "Delivery";
  paymentMethod: "Cash" | "UPI" | "Card";
  paymentStatus: "Paid" | "Pending";
  idempotencyKey: string;
  seatLabel?: string;
  tableNumbers?: number[];
  seatCodes?: string[];
  combinedGroupId?: string;
}) {
  return requestJson<{ order: ApiOrder }>(
    "/api/admin/orders",
    { method: "POST", body: JSON.stringify(payload) },
    true
  );
}

export function updateAdminOrderStatus(
  id: string,
  payload: {
    paymentStatus?: "Paid" | "Pending" | "Refunded" | "Cancelled";
    paymentMethod?: "Cash" | "UPI" | "Card";
    status?: "Completed" | "Preparing" | "Cancelled";
  }
) {
  return requestJson<{ order: ApiOrder }>(
    `/api/admin/orders/${id}`,
    { method: "PATCH", body: JSON.stringify(payload) },
    true
  );
}

export function deleteAdminOrder(id: string) {
  return requestJson<{ message: string; id: string }>(
    `/api/admin/orders/${id}`,
    { method: "DELETE" },
    true
  );
}

// Expenses
export function fetchAdminExpenses(params?: {
  date?: string;
  category?: string;
  search?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.date) qs.set("date", params.date);
  if (params?.category && params.category !== "All") qs.set("category", params.category);
  if (params?.search) qs.set("search", params.search);
  return requestJson<{
    expenses: ApiExpense[];
    categories: string[];
    presets: ExpensePreset[];
    summary: {
      filteredTotal: number;
      todayTotal: number;
      weekTotal: number;
      monthTotal: number;
    };
  }>(`/api/admin/expenses?${qs.toString()}`, {}, true);
}

export function createAdminExpense(payload: {
  name: string;
  category: string;
  amount: number;
  date: string;
  description?: string;
}) {
  return requestJson<{ expense: ApiExpense }>(
    "/api/admin/expenses",
    { method: "POST", body: JSON.stringify(payload) },
    true
  );
}

export function updateAdminExpense(
  id: string,
  payload: Partial<{
    name: string;
    category: string;
    amount: number;
    date: string;
    description: string;
  }>
) {
  return requestJson<{ expense: ApiExpense }>(
    `/api/admin/expenses/${id}`,
    { method: "PUT", body: JSON.stringify(payload) },
    true
  );
}

export function deleteAdminExpense(id: string) {
  return requestJson<{ message: string }>(`/api/admin/expenses/${id}`, { method: "DELETE" }, true);
}

// Staff & Payroll
export function fetchAdminStaff(params?: {
  role?: string;
  status?: string;
  search?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.role && params.role !== "All") qs.set("role", params.role);
  if (params?.status && params.status !== "All") qs.set("status", params.status);
  if (params?.search) qs.set("search", params.search);
  return requestJson<{
    staff: ApiStaff[];
    roles: string[];
    shifts: string[];
    statuses: string[];
    summary: {
      totalStaff: number;
      activeStaff: number;
      onLeaveStaff: number;
      monthlyPayroll: number;
      paidThisMonth: number;
      monthKey: string;
    };
  }>(`/api/admin/staff?${qs.toString()}`, {}, true);
}

export function createAdminStaff(payload: {
  name: string;
  phone: string;
  role: string;
  monthlySalary: number;
  shift?: string;
  status?: string;
  joiningDate?: string;
  notes?: string;
}) {
  return requestJson<{ staff: ApiStaff }>(
    "/api/admin/staff",
    { method: "POST", body: JSON.stringify(payload) },
    true
  );
}

export function updateAdminStaff(
  id: string,
  payload: Partial<{
    name: string;
    phone: string;
    role: string;
    monthlySalary: number;
    shift: string;
    status: string;
    joiningDate: string;
    notes: string;
  }>
) {
  return requestJson<{ staff: ApiStaff }>(
    `/api/admin/staff/${id}`,
    { method: "PUT", body: JSON.stringify(payload) },
    true
  );
}

export function deleteAdminStaff(id: string) {
  return requestJson<{ message: string }>(`/api/admin/staff/${id}`, { method: "DELETE" }, true);
}

export function payAdminStaffSalary(
  id: string,
  payload: { amount: number; date?: string; payoutType?: string; note?: string }
) {
  return requestJson<{ message: string; staff: ApiStaff; expense: ApiExpense }>(
    `/api/admin/staff/${id}/pay`,
    { method: "POST", body: JSON.stringify(payload) },
    true
  );
}

// Gallery
export function fetchAdminGallery() {
  return requestJson<{ photos: ApiGalleryPhoto[]; spanTypes: string[] }>(
    "/api/admin/gallery",
    {},
    true
  );
}

export function createAdminGalleryPhoto(formData: FormData) {
  return requestJson<{ photo: ApiGalleryPhoto }>(
    "/api/admin/gallery",
    { method: "POST", body: formData },
    true
  );
}

export function updateAdminGalleryPhoto(id: string, formData: FormData) {
  return requestJson<{ photo: ApiGalleryPhoto }>(
    `/api/admin/gallery/${id}`,
    { method: "PUT", body: formData },
    true
  );
}

export function deleteAdminGalleryPhoto(id: string) {
  return requestJson<{ message: string }>(`/api/admin/gallery/${id}`, { method: "DELETE" }, true);
}

// Reviews
export function fetchAdminReviews(status = "all") {
  return requestJson<{
    reviews: ApiReview[];
    summary: { total: number; averageRating: number };
  }>(`/api/admin/reviews?status=${encodeURIComponent(status)}`, {}, true);
}

export function moderateAdminReview(id: string, status: "approved" | "hidden" | "pending") {
  return requestJson<{ review: ApiReview }>(
    `/api/admin/reviews/${id}`,
    { method: "PATCH", body: JSON.stringify({ status }) },
    true
  );
}

export function deleteAdminReview(id: string) {
  return requestJson<{ message: string }>(`/api/admin/reviews/${id}`, { method: "DELETE" }, true);
}
