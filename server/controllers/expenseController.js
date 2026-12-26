import { Expense, EXPENSE_CATEGORIES } from "../models/Expense.js";
import {
  getISTDateKey,
  getISTMonthRange,
  getISTWeekRange,
  isValidDateKey,
} from "../utils/timezone.js";

export const TN_HOTEL_EXPENSE_PRESETS = [
  // Daily Bazaar, Meat & Seafood
  {
    name: "Fresh Broiler & Country Chicken",
    category: "Chicken and meat purchase",
    suggestedAmount: 3500,
    group: "Daily Market & Meat",
    description: "Daily morning chicken & Nattu Kozhi supply",
  },
  {
    name: "Fresh Goat / Mutton Cuts",
    category: "Chicken and meat purchase",
    suggestedAmount: 5500,
    group: "Daily Market & Meat",
    description: "Tender mutton for chukka, varuval & dum biryani",
  },
  {
    name: "Coastal Vanjaram Fish & Prawns",
    category: "Seafood purchase",
    suggestedAmount: 3200,
    group: "Daily Market & Meat",
    description: "Fresh catch seafood supply",
  },
  {
    name: "Sambar Onions, Tomatoes & Green Chillies",
    category: "Vegetables and groceries",
    suggestedAmount: 1200,
    group: "Daily Market & Meat",
    description: "Pearl onions & daily fresh vegetables",
  },
  {
    name: "Curry Leaves, Mint, Coriander & Ginger-Garlic",
    category: "Vegetables and groceries",
    suggestedAmount: 450,
    group: "Daily Market & Meat",
    description: "Fresh aromatic herbs & tadka leaves",
  },
  {
    name: "Fresh Banana Leaves (Vazhai Ilai) Bundle",
    category: "Vegetables and groceries",
    suggestedAmount: 350,
    group: "Daily Market & Meat",
    description: "Traditional dining & parcel banana leaves",
  },
  {
    name: "Seeraga Samba & Basmati Rice Bags",
    category: "Vegetables and groceries",
    suggestedAmount: 2800,
    group: "Daily Market & Meat",
    description: "Aged rice stock for Tamil Nadu dum biryanis",
  },
  {
    name: "Cold-Pressed Gingelly Oil & Whole Spices",
    category: "Vegetables and groceries",
    suggestedAmount: 1400,
    group: "Daily Market & Meat",
    description: "Nallennai, black pepper, kalpasi & Guntur chillies",
  },
  {
    name: "Farm Eggs & Maida / Parotta Flour",
    category: "Vegetables and groceries",
    suggestedAmount: 650,
    group: "Daily Market & Meat",
    description: "Egg roast & kothu parotta staples",
  },
  // Kitchen Fuel, Power & Maintenance
  {
    name: "Commercial LPG Gas Cylinder Refill",
    category: "Gas",
    suggestedAmount: 1950,
    group: "Fuel, Utilities & Upkeep",
    description: "19kg commercial kitchen LPG refill",
  },
  {
    name: "Live Charcoal & Wood-Fire Dum Stock",
    category: "Gas",
    suggestedAmount: 600,
    group: "Fuel, Utilities & Upkeep",
    description: "Grill chicken & dum charcoal",
  },
  {
    name: "TNEB / Commercial Electricity Bill",
    category: "Electricity",
    suggestedAmount: 4500,
    group: "Fuel, Utilities & Upkeep",
    description: "Kitchen, chiller & dining hall power",
  },
  {
    name: "Kitchen Vessel Tinning & Grinder Maintenance",
    category: "Maintenance",
    suggestedAmount: 850,
    group: "Fuel, Utilities & Upkeep",
    description: "Copper vessel & wet-grinder servicing",
  },
  {
    name: "Drinking Water Cans & Cleaning Supplies",
    category: "Maintenance",
    suggestedAmount: 350,
    group: "Fuel, Utilities & Upkeep",
    description: "20L RO water cans & kitchen sanitizers",
  },
  // Staff, Rent, Transport & Packaging
  {
    name: "Master Chef & Parotta Master Salary",
    category: "Staff salary",
    suggestedAmount: 18000,
    group: "Staff, Rent & Operations",
    description: "Lead culinary staff payroll",
  },
  {
    name: "Service, Cleaning & Kitchen Helper Wages",
    category: "Staff salary",
    suggestedAmount: 9000,
    group: "Staff, Rent & Operations",
    description: "Floor service & kitchen support wages",
  },
  {
    name: "Restaurant Shop Rent",
    category: "Rent",
    suggestedAmount: 25000,
    group: "Staff, Rent & Operations",
    description: "Monthly premises rent",
  },
  {
    name: "Market Auto / Delivery Fuel",
    category: "Transportation",
    suggestedAmount: 500,
    group: "Staff, Rent & Operations",
    description: "Bazaar transport & delivery fuel",
  },
  {
    name: "Takeaway Boxes, Foil & Butter Paper",
    category: "Other expenses",
    suggestedAmount: 750,
    group: "Staff, Rent & Operations",
    description: "Parcel packaging & salna containers",
  },
];

export async function getAdminExpenses(req, res, next) {
  try {
    const { date, startDate, endDate, category, search } = req.query;
    const filter = {};

    if (date && isValidDateKey(String(date))) {
      filter.istDate = String(date);
    } else if (startDate && endDate && isValidDateKey(String(startDate)) && isValidDateKey(String(endDate))) {
      filter.istDate = { $gte: String(startDate), $lte: String(endDate) };
    }

    if (category && category !== "All") {
      filter.category = String(category);
    }

    if (search && String(search).trim()) {
      const rx = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ name: rx }, { description: rx }, { category: rx }];
    }

    const expenses = await Expense.find(filter).sort({ istDate: -1, createdAt: -1 }).lean();

    const todayKey = getISTDateKey();
    const week = getISTWeekRange(todayKey);
    const month = getISTMonthRange(todayKey);

    const [todayAgg, weekAgg, monthAgg] = await Promise.all([
      Expense.aggregate([
        { $match: { istDate: todayKey } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Expense.aggregate([
        { $match: { istDate: { $gte: week.startDateKey, $lte: week.endDateKey } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Expense.aggregate([
        { $match: { istDate: { $gte: month.startDateKey, $lte: month.endDateKey } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
    ]);

    const filteredTotal = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);

    return res.json({
      expenses,
      categories: EXPENSE_CATEGORIES,
      presets: TN_HOTEL_EXPENSE_PRESETS,
      summary: {
        filteredTotal,
        todayTotal: todayAgg[0]?.total || 0,
        weekTotal: weekAgg[0]?.total || 0,
        monthTotal: monthAgg[0]?.total || 0,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function createExpense(req, res, next) {
  try {
    const name = String(req.body?.name || "").trim();
    const category = String(req.body?.category || "").trim();
    const amount = Number(req.body?.amount);
    const rawDate = req.body?.date ? String(req.body.date) : getISTDateKey();
    const description = String(req.body?.description || "").trim();

    if (!name) return res.status(400).json({ message: "Expense name is required" });
    if (!EXPENSE_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: "Valid expense category is required" });
    }
    if (!Number.isFinite(amount) || amount < 0) {
      return res.status(400).json({ message: "Expense amount must be zero or positive" });
    }

    const istDate = isValidDateKey(rawDate) ? rawDate : getISTDateKey(new Date(rawDate));
    const expenseDate = new Date(`${istDate}T12:00:00.000+05:30`);

    const created = await Expense.create({
      name,
      category,
      amount: Math.round(amount * 100) / 100,
      expenseDate,
      istDate,
      description,
    });

    return res.status(201).json({ expense: created });
  } catch (err) {
    return next(err);
  }
}

export async function updateExpense(req, res, next) {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ message: "Expense not found" });

    if (req.body?.name !== undefined) {
      const name = String(req.body.name).trim();
      if (!name) return res.status(400).json({ message: "Expense name cannot be empty" });
      expense.name = name;
    }
    if (req.body?.category !== undefined) {
      const category = String(req.body.category).trim();
      if (!EXPENSE_CATEGORIES.includes(category)) {
        return res.status(400).json({ message: "Invalid expense category" });
      }
      expense.category = category;
    }
    if (req.body?.amount !== undefined) {
      const amount = Number(req.body.amount);
      if (!Number.isFinite(amount) || amount < 0) {
        return res.status(400).json({ message: "Valid non-negative amount required" });
      }
      expense.amount = Math.round(amount * 100) / 100;
    }
    if (req.body?.date !== undefined) {
      const rawDate = String(req.body.date);
      const istDate = isValidDateKey(rawDate) ? rawDate : getISTDateKey(new Date(rawDate));
      expense.istDate = istDate;
      expense.expenseDate = new Date(`${istDate}T12:00:00.000+05:30`);
    }
    if (req.body?.description !== undefined) {
      expense.description = String(req.body.description).trim();
    }

    await expense.save();
    return res.json({ expense });
  } catch (err) {
    return next(err);
  }
}

export async function deleteExpense(req, res, next) {
  try {
    const deleted = await Expense.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Expense not found" });
    return res.json({ message: "Expense deleted", id: String(deleted._id) });
  } catch (err) {
    return next(err);
  }
}
