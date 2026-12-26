import { Table, TABLE_SECTIONS, TABLE_STATUSES } from "../models/Table.js";
import { Order } from "../models/Order.js";
import { getISTDateKey } from "../utils/timezone.js";

async function ensureDefaultTables() {
  const count = await Table.countDocuments();
  if (count > 0) return;

  const defaults = Array.from({ length: 6 }, (_, idx) => {
    const num = idx + 1;
    return {
      tableNumber: num,
      label: `Table ${num}`,
      chairCount: 4,
      section: "Main Hall",
      status: "Available",
      combinedGroupId: null,
      combinedLabel: "",
      notes: "",
    };
  });

  try {
    await Table.insertMany(defaults, { ordered: false });
  } catch (err) {
    if (err?.code !== 11000) throw err;
  }
}

async function cleanupDanglingCombineGroup(groupId) {
  if (!groupId) return;
  const members = await Table.find({ combinedGroupId: groupId })
    .sort({ tableNumber: 1 })
    .lean();

  if (members.length <= 1) {
    await Table.updateMany(
      { combinedGroupId: groupId },
      {
        $set: {
          combinedGroupId: null,
          combinedLabel: "",
          status: "Available",
        },
      }
    );
    return;
  }

  const autoLabel = members.map((t) => `Table ${t.tableNumber}`).join(" + ");
  await Table.updateMany(
    { combinedGroupId: groupId },
    { $set: { combinedLabel: autoLabel, status: "Combined" } }
  );
}

export async function getAdminTables(_req, res, next) {
  try {
    await ensureDefaultTables();
    const todayKey = getISTDateKey();

    const [tables, activeOrders] = await Promise.all([
      Table.find().sort({ tableNumber: 1 }).lean(),
      Order.find({
        istDate: todayKey,
        orderType: "Dine-in",
        paymentStatus: "Pending",
        status: { $ne: "Cancelled" },
        $or: [
          { "tableNumbers.0": { $exists: true } },
          { seatLabel: { $ne: "" } },
        ],
      })
        .sort({ createdAt: -1 })
        .limit(80)
        .select(
          "orderNumber items grandTotal customerName paymentMethod paymentStatus status seatLabel tableNumbers seatCodes combinedGroupId createdAt"
        )
        .lean(),
    ]);

    const totalTables = tables.length;
    const totalChairs = tables.reduce((s, t) => s + (Number(t.chairCount) || 0), 0);
    const availableTables = tables.filter((t) => t.status === "Available").length;
    const combinedGroups = new Set(
      tables.map((t) => t.combinedGroupId).filter(Boolean)
    ).size;

    return res.json({
      tables,
      sections: TABLE_SECTIONS,
      statuses: TABLE_STATUSES,
      activeOrders,
      summary: {
        totalTables,
        totalChairs,
        availableTables,
        occupiedOrCombined: totalTables - availableTables,
        combinedGroups,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function createTable(req, res, next) {
  try {
    await ensureDefaultTables();
    const {
      tableNumber,
      label = "",
      chairCount = 4,
      section = "Main Hall",
      status = "Available",
      notes = "",
    } = req.body || {};

    let num = Number(tableNumber);
    if (!Number.isFinite(num) || num < 1) {
      const highest = await Table.findOne()
        .sort({ tableNumber: -1 })
        .select("tableNumber")
        .lean();
      num = (highest?.tableNumber || 0) + 1;
    } else {
      num = Math.floor(num);
    }

    const exists = await Table.findOne({ tableNumber: num }).lean();
    if (exists) {
      return res
        .status(409)
        .json({ message: `Table ${num} already exists` });
    }

    const chairs = Math.min(24, Math.max(1, Math.floor(Number(chairCount) || 4)));
    const cleanSection = TABLE_SECTIONS.includes(section) ? section : "Main Hall";
    const cleanStatus = TABLE_STATUSES.includes(status) ? status : "Available";

    const table = await Table.create({
      tableNumber: num,
      label: String(label).trim() || `Table ${num}`,
      chairCount: chairs,
      section: cleanSection,
      status: cleanStatus,
      notes: String(notes).trim(),
    });

    return res.status(201).json({ table });
  } catch (err) {
    return next(err);
  }
}

export async function updateTable(req, res, next) {
  try {
    const existing = await Table.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: "Table not found" });
    }

    const { tableNumber, label, chairCount, section, status, notes } =
      req.body || {};

    if (tableNumber !== undefined) {
      const num = Math.floor(Number(tableNumber));
      if (!Number.isFinite(num) || num < 1) {
        return res.status(400).json({ message: "Valid table number is required" });
      }
      if (num !== existing.tableNumber) {
        const conflict = await Table.findOne({
          tableNumber: num,
          _id: { $ne: existing._id },
        }).lean();
        if (conflict) {
          return res
            .status(409)
            .json({ message: `Table ${num} already exists` });
        }
        if (existing.label === `Table ${existing.tableNumber}`) {
          existing.label = `Table ${num}`;
        }
        existing.tableNumber = num;
      }
    }

    if (label !== undefined) {
      existing.label = String(label).trim() || `Table ${existing.tableNumber}`;
    }
    if (chairCount !== undefined) {
      const chairs = Math.floor(Number(chairCount));
      if (!Number.isFinite(chairs) || chairs < 1 || chairs > 24) {
        return res
          .status(400)
          .json({ message: "Chairs per table must be between 1 and 24" });
      }
      existing.chairCount = chairs;
    }
    if (section !== undefined && TABLE_SECTIONS.includes(section)) {
      existing.section = section;
    }
    if (status !== undefined && TABLE_STATUSES.includes(status)) {
      existing.status = status;
      if (status !== "Combined" && existing.combinedGroupId) {
        const oldGrp = existing.combinedGroupId;
        existing.combinedGroupId = null;
        existing.combinedLabel = "";
        await existing.save();
        await cleanupDanglingCombineGroup(oldGrp);
        const refreshed = await Table.findById(existing._id).lean();
        return res.json({ table: refreshed });
      }
    }
    if (notes !== undefined) {
      existing.notes = String(notes).trim();
    }

    await existing.save();
    if (existing.combinedGroupId) {
      await cleanupDanglingCombineGroup(existing.combinedGroupId);
    }

    const updated = await Table.findById(existing._id).lean();
    return res.json({ table: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deleteTable(req, res, next) {
  try {
    const existing = await Table.findById(req.params.id).lean();
    if (!existing) {
      return res.status(404).json({ message: "Table not found" });
    }

    await Table.deleteOne({ _id: existing._id });
    if (existing.combinedGroupId) {
      await cleanupDanglingCombineGroup(existing.combinedGroupId);
    }

    return res.json({
      message: `Table ${existing.tableNumber} removed`,
      id: req.params.id,
    });
  } catch (err) {
    return next(err);
  }
}

export async function combineTables(req, res, next) {
  try {
    const { tableIds, customLabel = "" } = req.body || {};
    if (!Array.isArray(tableIds) || tableIds.length < 2) {
      return res
        .status(400)
        .json({ message: "Select at least 2 tables to combine together" });
    }

    const uniqueIds = Array.from(new Set(tableIds.map(String)));
    const selected = await Table.find({ _id: { $in: uniqueIds } })
      .sort({ tableNumber: 1 })
      .lean();

    if (selected.length < 2) {
      return res
        .status(400)
        .json({ message: "At least 2 valid tables are required to combine" });
    }

    const previousGroups = Array.from(
      new Set(selected.map((t) => t.combinedGroupId).filter(Boolean))
    );

    const groupId = `GRP-${Date.now().toString(36).toUpperCase()}`;
    const autoLabel = selected.map((t) => `Table ${t.tableNumber}`).join(" + ");
    const cleanLabel = String(customLabel).trim() || autoLabel;

    await Table.updateMany(
      { _id: { $in: selected.map((t) => t._id) } },
      {
        $set: {
          combinedGroupId: groupId,
          combinedLabel: cleanLabel,
          status: "Combined",
        },
      }
    );

    for (const oldGroupId of previousGroups) {
      await cleanupDanglingCombineGroup(oldGroupId);
    }

    const tables = await Table.find().sort({ tableNumber: 1 }).lean();
    return res.json({
      message: `Combined ${cleanLabel}`,
      combinedGroupId: groupId,
      combinedLabel: cleanLabel,
      tables,
    });
  } catch (err) {
    return next(err);
  }
}

export async function splitCombinedTables(req, res, next) {
  try {
    const { combinedGroupId, tableIds } = req.body || {};
    if (!combinedGroupId && (!Array.isArray(tableIds) || tableIds.length === 0)) {
      return res
        .status(400)
        .json({ message: "Specify combinedGroupId or tableIds to split" });
    }

    let affectedGroups = [];
    if (combinedGroupId) {
      await Table.updateMany(
        { combinedGroupId: String(combinedGroupId) },
        {
          $set: {
            combinedGroupId: null,
            combinedLabel: "",
            status: "Available",
          },
        }
      );
    } else {
      const targetTables = await Table.find({
        _id: { $in: tableIds.map(String) },
      }).lean();
      affectedGroups = Array.from(
        new Set(targetTables.map((t) => t.combinedGroupId).filter(Boolean))
      );
      await Table.updateMany(
        { _id: { $in: tableIds.map(String) } },
        {
          $set: {
            combinedGroupId: null,
            combinedLabel: "",
            status: "Available",
          },
        }
      );
      for (const grp of affectedGroups) {
        await cleanupDanglingCombineGroup(grp);
      }
    }

    const tables = await Table.find().sort({ tableNumber: 1 }).lean();
    return res.json({
      message: "Tables uncombined and set to Available",
      tables,
    });
  } catch (err) {
    return next(err);
  }
}
