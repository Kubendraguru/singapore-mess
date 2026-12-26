import { Order } from "../models/Order.js";
import { Expense } from "../models/Expense.js";
import { Review } from "../models/Review.js";
import {
  addDaysIST,
  getISTDateKey,
  getISTMonthRange,
  getISTWeekRange,
  isValidDateKey,
  listCalendarDays,
} from "../utils/timezone.js";

function computeNetStatus(netResult) {
  if (netResult > 0) return "Profit";
  if (netResult < 0) return "Loss";
  return "Break-even";
}

function paidSalesMatch(dateFilter) {
  return {
    istDate: dateFilter,
    paymentStatus: "Paid",
    status: { $ne: "Cancelled" },
  };
}

async function computePeriodMetrics(startDateKey, endDateKey) {
  const dateFilter =
    startDateKey === endDateKey
      ? startDateKey
      : { $gte: startDateKey, $lte: endDateKey };

  const [paidAgg, allOrdersAgg, expAgg] = await Promise.all([
    Order.aggregate([
      { $match: paidSalesMatch(dateFilter) },
      {
        $group: {
          _id: null,
          paidSales: { $sum: "$grandTotal" },
          paidOrders: { $sum: 1 },
        },
      },
    ]),
    Order.aggregate([
      { $match: { istDate: dateFilter } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
        },
      },
    ]),
    Expense.aggregate([
      { $match: { istDate: dateFilter } },
      {
        $group: {
          _id: null,
          totalExpenses: { $sum: "$amount" },
        },
      },
    ]),
  ]);

  const paidSales = paidAgg[0]?.paidSales || 0;
  const paidOrders = paidAgg[0]?.paidOrders || 0;
  const totalOrders = allOrdersAgg[0]?.totalOrders || 0;
  const totalExpenses = expAgg[0]?.totalExpenses || 0;
  const netResult = Math.round((paidSales - totalExpenses) * 100) / 100;

  return {
    startDateKey,
    endDateKey,
    paidSales,
    totalExpenses,
    netResult,
    netStatus: computeNetStatus(netResult),
    totalOrders,
    paidOrders,
  };
}

export async function getDashboardOverview(_req, res, next) {
  try {
    const todayKey = getISTDateKey();
    const week = getISTWeekRange(todayKey);
    const month = getISTMonthRange(todayKey);
    const dailyChartStart = addDaysIST(todayKey, -13);

    const [
      todayMetrics,
      weekMetrics,
      monthMetrics,
      bestSellingFoods,
      recentOrders,
      pendingReviewsCount,
      customerOnlinePendingCount,
      dailySalesAgg,
      dailyExpAgg,
      expenseByCatAgg,
    ] = await Promise.all([
      computePeriodMetrics(todayKey, todayKey),
      computePeriodMetrics(week.startDateKey, week.endDateKey),
      computePeriodMetrics(month.startDateKey, month.endDateKey),
      Order.aggregate([
        {
          $match: {
            paymentStatus: "Paid",
            status: { $ne: "Cancelled" },
          },
        },
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.name",
            category: { $first: "$items.category" },
            quantitySold: { $sum: "$items.quantity" },
            revenue: { $sum: "$items.itemTotal" },
          },
        },
        { $sort: { quantitySold: -1, revenue: -1 } },
        { $limit: 6 },
      ]),
      Order.find({}).sort({ createdAt: -1 }).limit(8).lean(),
      Review.countDocuments({ status: "pending" }),
      Order.countDocuments({
        orderSource: "Customer Online",
        status: { $ne: "Cancelled" },
        $or: [{ paymentStatus: "Pending" }, { status: "Preparing" }],
      }),
      Order.aggregate([
        { $match: paidSalesMatch({ $gte: dailyChartStart, $lte: todayKey }) },
        {
          $group: {
            _id: "$istDate",
            sales: { $sum: "$grandTotal" },
            orders: { $sum: 1 },
          },
        },
      ]),
      Expense.aggregate([
        { $match: { istDate: { $gte: dailyChartStart, $lte: todayKey } } },
        {
          $group: {
            _id: "$istDate",
            expenses: { $sum: "$amount" },
          },
        },
      ]),
      Expense.aggregate([
        { $match: { istDate: { $gte: month.startDateKey, $lte: month.endDateKey } } },
        {
          $group: {
            _id: "$category",
            total: { $sum: "$amount" },
          },
        },
        { $sort: { total: -1 } },
      ]),
    ]);

    const salesByDay = new Map(dailySalesAgg.map((d) => [d._id, d]));
    const expByDay = new Map(dailyExpAgg.map((d) => [d._id, d]));

    const dailySeries = listCalendarDays(dailyChartStart, todayKey).map((day) => {
      const sales = salesByDay.get(day)?.sales || 0;
      const expenses = expByDay.get(day)?.expenses || 0;
      const net = Math.round((sales - expenses) * 100) / 100;
      return {
        date: day,
        label: day.slice(5),
        sales,
        expenses,
        net,
        orders: salesByDay.get(day)?.orders || 0,
      };
    });

    // Weekly series (last 6 calendar weeks in IST)
    const weeklySeries = [];
    for (let w = 5; w >= 0; w--) {
      const anchor = addDaysIST(todayKey, -w * 7);
      const r = getISTWeekRange(anchor);
      const metrics = await computePeriodMetrics(r.startDateKey, r.endDateKey);
      weeklySeries.push({
        label: `${r.startDateKey.slice(5)}`,
        startDate: r.startDateKey,
        endDate: r.endDateKey,
        sales: metrics.paidSales,
        expenses: metrics.totalExpenses,
        net: metrics.netResult,
      });
    }

    // Monthly series (last 6 months in IST)
    const monthlySeries = [];
    const [curYear, curMonth] = todayKey.split("-").map(Number);
    for (let m = 5; m >= 0; m--) {
      const dt = new Date(Date.UTC(curYear, curMonth - 1 - m, 15));
      const ym = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}`;
      const r = getISTMonthRange(ym);
      const metrics = await computePeriodMetrics(r.startDateKey, r.endDateKey);
      monthlySeries.push({
        label: ym,
        sales: metrics.paidSales,
        expenses: metrics.totalExpenses,
        net: metrics.netResult,
      });
    }

    return res.json({
      timezone: "Asia/Kolkata",
      todayDateKey: todayKey,
      today: todayMetrics,
      week: weekMetrics,
      month: monthMetrics,
      bestSellingFoods: bestSellingFoods.map((f) => ({
        name: f._id,
        category: f.category,
        quantitySold: f.quantitySold,
        revenue: f.revenue,
      })),
      recentOrders,
      pendingReviewsCount,
      customerOnlinePendingCount,
      charts: {
        dailySeries,
        weeklySeries,
        monthlySeries,
        expenseByCategory: expenseByCatAgg.map((e) => ({
          category: e._id,
          total: e.total,
        })),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAccountsReport(req, res, next) {
  try {
    const todayKey = getISTDateKey();
    const mode = String(req.query?.mode || "daily");
    const anchorDate =
      req.query?.date && isValidDateKey(String(req.query.date))
        ? String(req.query.date)
        : todayKey;

    let startDateKey = anchorDate;
    let endDateKey = anchorDate;

    if (mode === "weekly") {
      const r = getISTWeekRange(anchorDate);
      startDateKey = r.startDateKey;
      endDateKey = r.endDateKey;
    } else if (mode === "monthly") {
      const monthParam =
        req.query?.month && /^\d{4}-\d{2}$/.test(String(req.query.month))
          ? String(req.query.month)
          : anchorDate;
      const r = getISTMonthRange(monthParam);
      startDateKey = r.startDateKey;
      endDateKey = r.endDateKey;
    } else if (
      mode === "custom" &&
      isValidDateKey(String(req.query?.startDate || "")) &&
      isValidDateKey(String(req.query?.endDate || ""))
    ) {
      startDateKey = String(req.query.startDate);
      endDateKey = String(req.query.endDate);
      if (startDateKey > endDateKey) {
        [startDateKey, endDateKey] = [endDateKey, startDateKey];
      }
    }

    const dateFilter =
      startDateKey === endDateKey
        ? startDateKey
        : { $gte: startDateKey, $lte: endDateKey };

    const [orders, expenses] = await Promise.all([
      Order.find({ istDate: dateFilter }).sort({ createdAt: -1 }).lean(),
      Expense.find({ istDate: dateFilter }).sort({ istDate: -1, createdAt: -1 }).lean(),
    ]);

    // Calculate summary strictly counting Paid & non-Cancelled orders as sales revenue
    const paidOrdersList = orders.filter(
      (o) => o.paymentStatus === "Paid" && o.status !== "Cancelled"
    );
    const pendingOrdersList = orders.filter(
      (o) => o.paymentStatus === "Pending" && o.status !== "Cancelled"
    );
    const cancelledOrRefundedList = orders.filter(
      (o) =>
        o.paymentStatus === "Cancelled" ||
        o.paymentStatus === "Refunded" ||
        o.status === "Cancelled"
    );

    const paidSales = paidOrdersList.reduce((s, o) => s + Number(o.grandTotal || 0), 0);
    const pendingAmount = pendingOrdersList.reduce((s, o) => s + Number(o.grandTotal || 0), 0);
    const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
    const netResult = Math.round((paidSales - totalExpenses) * 100) / 100;

    // Group food-wise sales from paid orders
    const foodMap = new Map();
    const paymentMap = new Map([
      ["Cash", { method: "Cash", count: 0, amount: 0 }],
      ["UPI", { method: "UPI", count: 0, amount: 0 }],
      ["Card", { method: "Card", count: 0, amount: 0 }],
    ]);

    for (const order of paidOrdersList) {
      const pEntry = paymentMap.get(order.paymentMethod) || {
        method: order.paymentMethod,
        count: 0,
        amount: 0,
      };
      pEntry.count += 1;
      pEntry.amount += Number(order.grandTotal || 0);
      paymentMap.set(order.paymentMethod, pEntry);

      for (const item of order.items || []) {
        const key = `${item.name}__${item.unitPrice}`;
        const existing = foodMap.get(key) || {
          name: item.name,
          category: item.category,
          unitPrice: item.unitPrice,
          quantity: 0,
          revenue: 0,
        };
        existing.quantity += Number(item.quantity || 0);
        existing.revenue += Number(item.itemTotal || 0);
        foodMap.set(key, existing);
      }
    }

    // Build complete calendar-day ledger (includes ALL days even with 0 orders/expenses)
    const dayMap = new Map();
    for (const dayKey of listCalendarDays(startDateKey, endDateKey)) {
      dayMap.set(dayKey, {
        date: dayKey,
        paidSales: 0,
        expenses: 0,
        netResult: 0,
        netStatus: "Break-even",
        totalOrders: 0,
        paidOrders: 0,
      });
    }

    for (const order of orders) {
      const row = dayMap.get(order.istDate);
      if (!row) continue;
      row.totalOrders += 1;
      if (order.paymentStatus === "Paid" && order.status !== "Cancelled") {
        row.paidOrders += 1;
        row.paidSales += Number(order.grandTotal || 0);
      }
    }

    for (const exp of expenses) {
      const row = dayMap.get(exp.istDate);
      if (!row) continue;
      row.expenses += Number(exp.amount || 0);
    }

    const calendarDays = Array.from(dayMap.values()).map((row) => {
      const net = Math.round((row.paidSales - row.expenses) * 100) / 100;
      return {
        ...row,
        netResult: net,
        netStatus: computeNetStatus(net),
      };
    });

    const foodWiseSales = Array.from(foodMap.values()).sort((a, b) => b.revenue - a.revenue);

    return res.json({
      timezone: "Asia/Kolkata",
      mode,
      startDateKey,
      endDateKey,
      summary: {
        totalOrders: orders.length,
        paidOrders: paidOrdersList.length,
        pendingOrders: pendingOrdersList.length,
        cancelledOrRefundedOrders: cancelledOrRefundedList.length,
        paidSales,
        pendingAmount,
        totalExpenses,
        netResult,
        netStatus: computeNetStatus(netResult),
      },
      foodWiseSales,
      paymentDetails: Array.from(paymentMap.values()),
      calendarDays,
      orders,
      expenses,
    });
  } catch (err) {
    return next(err);
  }
}
