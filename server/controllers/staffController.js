import {
  Staff,
  STAFF_ROLES,
  STAFF_SHIFTS,
  STAFF_STATUSES,
} from "../models/Staff.js";
import { Expense } from "../models/Expense.js";
import {
  getISTDateKey,
  isValidDateKey,
  istRangeToUTC,
} from "../utils/timezone.js";

export async function getAdminStaff(req, res, next) {
  try {
    const { role, status, search } = req.query;
    const filter = {};
    if (role && role !== "All") filter.role = String(role);
    if (status && status !== "All") filter.status = String(status);
    if (search && String(search).trim()) {
      const rx = new RegExp(
        String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );
      filter.$or = [{ name: rx }, { phone: rx }, { role: rx }, { notes: rx }];
    }

    const todayKey = getISTDateKey();
    const monthPrefix = todayKey.slice(0, 7);

    const [staff, allStaff, monthSalaryExpenses] = await Promise.all([
      Staff.find(filter).sort({ status: 1, monthlySalary: -1, createdAt: -1 }).lean(),
      Staff.find({}).select("status monthlySalary").lean(),
      Expense.find({
        category: "Staff salary",
        istDate: { $regex: `^${monthPrefix}` },
      })
        .select("amount")
        .lean(),
    ]);

    const totalStaff = allStaff.length;
    const activeStaff = allStaff.filter((s) => s.status === "Active").length;
    const onLeaveStaff = allStaff.filter((s) => s.status === "On Leave").length;
    const monthlyPayroll = allStaff
      .filter((s) => s.status !== "Inactive")
      .reduce((sum, s) => sum + Number(s.monthlySalary || 0), 0);
    const paidThisMonth = monthSalaryExpenses.reduce(
      (sum, e) => sum + Number(e.amount || 0),
      0
    );

    return res.json({
      staff,
      roles: STAFF_ROLES,
      shifts: STAFF_SHIFTS,
      statuses: STAFF_STATUSES,
      summary: {
        totalStaff,
        activeStaff,
        onLeaveStaff,
        monthlyPayroll: Math.round(monthlyPayroll * 100) / 100,
        paidThisMonth: Math.round(paidThisMonth * 100) / 100,
        monthKey: monthPrefix,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function createStaff(req, res, next) {
  try {
    const name = String(req.body?.name || "").trim();
    const phone = String(req.body?.phone || "").trim();
    const role = String(req.body?.role || "Kitchen Helper").trim();
    const monthlySalary = Number(req.body?.monthlySalary);
    const shift = String(req.body?.shift || "Full Day").trim();
    const status = String(req.body?.status || "Active").trim();
    const joiningDate = isValidDateKey(String(req.body?.joiningDate || ""))
      ? String(req.body.joiningDate)
      : getISTDateKey();
    const notes = String(req.body?.notes || "").trim();

    if (!name) {
      return res.status(400).json({ message: "Staff name is required" });
    }
    if (!phone || phone.length < 6) {
      return res.status(400).json({ message: "Valid phone number is required" });
    }
    if (!STAFF_ROLES.includes(role)) {
      return res.status(400).json({ message: "Invalid staff role selected" });
    }
    if (!Number.isFinite(monthlySalary) || monthlySalary < 0) {
      return res.status(400).json({ message: "Valid monthly salary is required" });
    }

    const created = await Staff.create({
      name,
      phone,
      role,
      monthlySalary: Math.round(monthlySalary * 100) / 100,
      shift: STAFF_SHIFTS.includes(shift) ? shift : "Full Day",
      status: STAFF_STATUSES.includes(status) ? status : "Active",
      joiningDate,
      notes,
    });

    return res.status(201).json({ staff: created });
  } catch (err) {
    return next(err);
  }
}

export async function updateStaff(req, res, next) {
  try {
    const staff = await Staff.findById(req.params.id);
    if (!staff) {
      return res.status(404).json({ message: "Staff member not found" });
    }

    if (req.body?.name !== undefined) {
      const name = String(req.body.name).trim();
      if (!name) return res.status(400).json({ message: "Staff name cannot be empty" });
      staff.name = name;
    }
    if (req.body?.phone !== undefined) {
      const phone = String(req.body.phone).trim();
      if (!phone || phone.length < 6) {
        return res.status(400).json({ message: "Valid phone number is required" });
      }
      staff.phone = phone;
    }
    if (req.body?.role !== undefined) {
      const role = String(req.body.role).trim();
      if (!STAFF_ROLES.includes(role)) {
        return res.status(400).json({ message: "Invalid staff role" });
      }
      staff.role = role;
    }
    if (req.body?.monthlySalary !== undefined) {
      const sal = Number(req.body.monthlySalary);
      if (!Number.isFinite(sal) || sal < 0) {
        return res.status(400).json({ message: "Valid monthly salary is required" });
      }
      staff.monthlySalary = Math.round(sal * 100) / 100;
    }
    if (req.body?.shift !== undefined && STAFF_SHIFTS.includes(String(req.body.shift))) {
      staff.shift = String(req.body.shift);
    }
    if (req.body?.status !== undefined && STAFF_STATUSES.includes(String(req.body.status))) {
      staff.status = String(req.body.status);
    }
    if (
      req.body?.joiningDate !== undefined &&
      isValidDateKey(String(req.body.joiningDate))
    ) {
      staff.joiningDate = String(req.body.joiningDate);
    }
    if (req.body?.notes !== undefined) {
      staff.notes = String(req.body.notes).trim();
    }

    await staff.save();
    return res.json({ staff });
  } catch (err) {
    return next(err);
  }
}

export async function deleteStaff(req, res, next) {
  try {
    const staff = await Staff.findByIdAndDelete(req.params.id);
    if (!staff) {
      return res.status(404).json({ message: "Staff member not found" });
    }
    return res.json({ message: "Staff member removed", id: req.params.id });
  } catch (err) {
    return next(err);
  }
}

export async function payStaffSalary(req, res, next) {
  try {
    const staff = await Staff.findById(req.params.id);
    if (!staff) {
      return res.status(404).json({ message: "Staff member not found" });
    }

    const PAYOUT_TYPE_MAP = {
      day: "Daily Salary",
      "daily salary": "Daily Salary",
      week: "Weekly Salary",
      "weekly salary": "Weekly Salary",
      month: "Monthly Salary",
      "monthly salary": "Monthly Salary",
      festival: "Festival Bonus",
      "festival bonus": "Festival Bonus",
      "salary advance": "Salary Advance",
      advance: "Salary Advance",
    };

    const rawPayoutType = String(req.body?.payoutType || "Monthly Salary").trim();
    const payoutType =
      PAYOUT_TYPE_MAP[rawPayoutType.toLowerCase()] || rawPayoutType || "Monthly Salary";

    let fallbackAmount = Number(staff.monthlySalary);
    if (payoutType === "Daily Salary") {
      fallbackAmount = Math.round(Number(staff.monthlySalary || 0) / 30);
    } else if (payoutType === "Weekly Salary") {
      fallbackAmount = Math.round(Number(staff.monthlySalary || 0) / 4);
    }

    const rawAmount =
      req.body?.amount !== undefined && req.body?.amount !== ""
        ? Number(req.body.amount)
        : fallbackAmount;
    if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
      return res.status(400).json({ message: "Valid salary payout amount is required" });
    }

    const amount = Math.round(rawAmount * 100) / 100;
    const istDate = isValidDateKey(String(req.body?.date || ""))
      ? String(req.body.date)
      : getISTDateKey();
    const note = String(req.body?.note || "").trim();

    const expense = await Expense.create({
      name: `${staff.name} (${staff.role}) — ${payoutType}`,
      category: "Staff salary",
      amount,
      istDate,
      expenseDate: istRangeToUTC(istDate).startUtc,
      description: note || `Salary payout for ${staff.name} (${staff.role})`,
    });

    staff.lastSalaryPaidAt = new Date();
    staff.lastSalaryPaidDate = istDate;
    staff.lastSalaryPaidAmount = amount;
    staff.totalPaidAllTime = Math.round((Number(staff.totalPaidAllTime || 0) + amount) * 100) / 100;
    await staff.save();

    return res.status(201).json({
      message: `Recorded ₹${amount} payout in Staff salary expenses`,
      staff,
      expense,
    });
  } catch (err) {
    return next(err);
  }
}
