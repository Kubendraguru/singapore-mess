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
  slug?: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  price: number;
  currency: string;
  category: string;
  bookSectionId?: string | null;
  image: string;
  dietary: string[];
  prepTime: string;
  servingNote: string;
  isAvailable?: boolean;
  isSignature?: boolean;
  sortOrder?: number;
}

export interface ApiMenuCategory {
  id: string;
  pageNumber: number;
  title: string;
  subtitle: string;
  dishes: ApiFood[];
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

export interface ApiExpense {
  _id: string;
  name: string;
  category: string;
  amount: number;
  expenseDate: string;
  istDate: string;
  description?: string;
  createdAt: string;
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
  span: string;
  image: string;
  isActive: boolean;
  sortOrder: number;
  createdAt?: string;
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
  verified?: boolean;
  submittedAt?: string;
  istDate?: string;
}

const TOKEN_STORAGE_KEY = "singapore_mess_admin_token";

export function getStoredAdminToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredAdminToken(token: string) {
  try {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // ignore storage errors
  }
}

export function clearStoredAdminToken() {
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore
  }
}

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  requireAuth = false
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (requireAuth) {
    const token = getStoredAdminToken();
    if (!token) {
      throw new Error("AUTH_REQUIRED");
    }
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (res.status === 401 && requireAuth) {
    clearStoredAdminToken();
    throw new Error(data.message || "Session expired. Please log in again.");
  }

  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }

  return data as T;
}

// Public Website APIs
export function fetchPublicMenu() {
  return requestJson<{
    categories: ApiMenuCategory[];
    foods: ApiFood[];
    availableCategories: string[];
  }>("/api/public/menu");
}

export function fetchPublicGallery() {
  return requestJson<{ photos: ApiGalleryPhoto[] }>("/api/public/gallery");
}

export function fetchPublicReviews() {
  return requestJson<{
    reviews: ApiReview[];
    averageRating: number;
    totalCount: number;
  }>("/api/public/reviews");
}

export function submitPublicReview(payload: {
  name: string;
  handle?: string;
  dish?: string;
  rating: number;
  message: string;
}) {
  return requestJson<{ message: string; review: { id: string; status: string } }>(
    "/api/public/reviews",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export function submitPublicOnlineOrder(payload: {
  items: Array<{ foodId?: string; id?: string; quantity: number }>;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  paymentMethod: "Cash" | "UPI" | "Card";
  notes?: string;
  idempotencyKey: string;
}) {
  return requestJson<{
    message: string;
    order: ApiOrder;
    deduplicated?: boolean;
    whatsappUrl?: string;
    adminWhatsappNumber?: string;
    whatsappMessage?: string;
    automatedSent?: boolean;
  }>("/api/public/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// Auth APIs
export function loginAdminApi(username: string, password: string) {
  return requestJson<{ token: string; admin: AdminProfile }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export function fetchCurrentAdminApi() {
  return requestJson<{ admin: AdminProfile }>("/api/auth/me", {}, true);
}

// Dashboard & Accounts APIs
export interface PeriodMetrics {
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
  today: PeriodMetrics;
  week: PeriodMetrics;
  month: PeriodMetrics;
  bestSellingFoods: Array<{
    name: string;
    category: string;
    quantitySold: number;
    revenue: number;
  }>;
  recentOrders: ApiOrder[];
  pendingReviewsCount: number;
  customerOnlinePendingCount?: number;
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
      startDate: string;
      endDate: string;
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

export function fetchDashboardOverview() {
  return requestJson<DashboardOverviewResponse>("/api/admin/dashboard", {}, true);
}

export interface AccountsReportResponse {
  timezone: string;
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
  foodWiseSales: Array<{
    name: string;
    category: string;
    unitPrice: number;
    quantity: number;
    revenue: number;
  }>;
  paymentDetails: Array<{
    method: string;
    count: number;
    amount: number;
  }>;
  calendarDays: Array<{
    date: string;
    paidSales: number;
    expenses: number;
    netResult: number;
    netStatus: "Profit" | "Loss" | "Break-even";
    totalOrders: number;
    paidOrders: number;
  }>;
  orders: ApiOrder[];
  expenses: ApiExpense[];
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
  return requestJson<AccountsReportResponse>(
    `/api/admin/accounts?${qs.toString()}`,
    {},
    true
  );
}

// Food CRUD APIs
export function fetchAdminFoods(params?: {
  category?: string;
  search?: string;
  availability?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.category) qs.set("category", params.category);
  if (params?.search) qs.set("search", params.search);
  if (params?.availability) qs.set("availability", params.availability);
  return requestJson<{ foods: ApiFood[]; categories: string[] }>(
    `/api/admin/foods?${qs.toString()}`,
    {},
    true
  );
}

export function createAdminFood(formData: FormData) {
  return requestJson<{ food: ApiFood }>(
    "/api/admin/foods",
    {
      method: "POST",
      body: formData,
    },
    true
  );
}

export function updateAdminFood(id: string, formData: FormData) {
  return requestJson<{ food: ApiFood }>(
    `/api/admin/foods/${id}`,
    {
      method: "PUT",
      body: formData,
    },
    true
  );
}

export function toggleAdminFoodAvailability(id: string) {
  return requestJson<{ food: ApiFood }>(
    `/api/admin/foods/${id}/availability`,
    { method: "PATCH" },
    true
  );
}

export function deleteAdminFood(id: string) {
  return requestJson<{ message: string; id: string }>(
    `/api/admin/foods/${id}`,
    { method: "DELETE" },
    true
  );
}

// Order & Billing APIs
export function fetchAdminOrders(params?: {
  date?: string;
  paymentStatus?: string;
  orderType?: string;
  orderSource?: string;
  search?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.date) qs.set("date", params.date);
  if (params?.paymentStatus) qs.set("paymentStatus", params.paymentStatus);
  if (params?.orderType) qs.set("orderType", params.orderType);
  if (params?.orderSource) qs.set("orderSource", params.orderSource);
  if (params?.search) qs.set("search", params.search);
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
  orderDate?: string;
  seatLabel?: string;
  tableNumbers?: number[];
  seatCodes?: string[];
  combinedGroupId?: string;
  notes?: string;
}) {
  return requestJson<{ order: ApiOrder; deduplicated?: boolean }>(
    "/api/admin/orders",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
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
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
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

// Expense CRUD APIs
export function fetchAdminExpenses(params?: {
  date?: string;
  startDate?: string;
  endDate?: string;
  category?: string;
  search?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.date) qs.set("date", params.date);
  if (params?.startDate) qs.set("startDate", params.startDate);
  if (params?.endDate) qs.set("endDate", params.endDate);
  if (params?.category) qs.set("category", params.category);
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

// Gallery Management APIs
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
  return requestJson<{ message: string; id: string }>(
    `/api/admin/gallery/${id}`,
    { method: "DELETE" },
    true
  );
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
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    true
  );
}

export function updateAdminExpense(
  id: string,
  payload: {
    name?: string;
    category?: string;
    amount?: number;
    date?: string;
    description?: string;
  }
) {
  return requestJson<{ expense: ApiExpense }>(
    `/api/admin/expenses/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
    true
  );
}

export function deleteAdminExpense(id: string) {
  return requestJson<{ message: string; id: string }>(
    `/api/admin/expenses/${id}`,
    { method: "DELETE" },
    true
  );
}

// Review Moderation APIs
export function fetchAdminReviews(status?: string) {
  const qs = status && status !== "all" ? `?status=${encodeURIComponent(status)}` : "";
  return requestJson<{
    reviews: ApiReview[];
    stats: {
      total: number;
      approved: number;
      pending: number;
      hidden: number;
      averageRating: number;
    };
  }>(`/api/admin/reviews${qs}`, {}, true);
}

export function moderateAdminReview(
  id: string,
  status: "approved" | "hidden" | "pending"
) {
  return requestJson<{ review: ApiReview }>(
    `/api/admin/reviews/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
    true
  );
}

export function deleteAdminReview(id: string) {
  return requestJson<{ message: string; id: string }>(
    `/api/admin/reviews/${id}`,
    { method: "DELETE" },
    true
  );
}

// Staff & Payroll Management APIs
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
  lastSalaryPaidAt?: string | null;
  lastSalaryPaidDate?: string;
  lastSalaryPaidAmount?: number;
  totalPaidAllTime?: number;
  createdAt?: string;
}

export function fetchAdminStaff(params?: {
  role?: string;
  status?: string;
  search?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.role && params.role !== "All") qs.set("role", params.role);
  if (params?.status && params.status !== "All") qs.set("status", params.status);
  if (params?.search) qs.set("search", params.search);
  const query = qs.toString() ? `?${qs.toString()}` : "";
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
  }>(`/api/admin/staff${query}`, {}, true);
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
  return requestJson<{ message: string; id: string }>(
    `/api/admin/staff/${id}`,
    { method: "DELETE" },
    true
  );
}

export function payAdminStaffSalary(
  id: string,
  payload: {
    amount: number;
    date?: string;
    payoutType?: string;
    note?: string;
  }
) {
  return requestJson<{ message: string; staff: ApiStaff; expense: ApiExpense }>(
    `/api/admin/staff/${id}/pay`,
    { method: "POST", body: JSON.stringify(payload) },
    true
  );
}

// Dining Table & Chair Management APIs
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
  createdAt?: string;
}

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
  status?: string;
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
  return requestJson<{ message: string; id: string }>(
    `/api/admin/tables/${id}`,
    { method: "DELETE" },
    true
  );
}

export function combineAdminTables(payload: {
  tableIds: string[];
  customLabel?: string;
}) {
  return requestJson<{
    message: string;
    combinedGroupId: string;
    combinedLabel: string;
    tables: ApiTable[];
  }>(
    "/api/admin/tables/combine",
    { method: "POST", body: JSON.stringify(payload) },
    true
  );
}

export function splitAdminTables(payload: {
  combinedGroupId?: string;
  tableIds?: string[];
}) {
  return requestJson<{ message: string; tables: ApiTable[] }>(
    "/api/admin/tables/split",
    { method: "POST", body: JSON.stringify(payload) },
    true
  );
}
