import mongoose from "mongoose";
import { Food } from "../models/Food.js";
import { Order } from "../models/Order.js";
import { Table } from "../models/Table.js";
import {
  buildCustomerToAdminWhatsAppUrl,
  dispatchAutomatedAdminWhatsApp,
} from "../utils/whatsapp.js";
import {
  getISTDateKey,
  isValidDateKey,
  istRangeToUTC,
} from "../utils/timezone.js";

async function syncTablesAfterOrderChange(tableNumbers, istDateKey) {
  if (!Array.isArray(tableNumbers) || tableNumbers.length === 0) return;

  for (const num of tableNumbers) {
    const hasPending = await Order.exists({
      istDate: istDateKey,
      orderType: "Dine-in",
      paymentStatus: "Pending",
      status: { $ne: "Cancelled" },
      tableNumbers: num,
    });

    if (hasPending) {
      await Table.updateOne(
        { tableNumber: num, status: "Available" },
        { $set: { status: "Occupied" } }
      );
    } else {
      await Table.updateOne(
        { tableNumber: num },
        {
          $set: {
            status: "Available",
            combinedGroupId: null,
            combinedLabel: "",
          },
        }
      );
    }
  }
}

async function generateUniqueOrderNumber(istDateKey) {
  const datePart = istDateKey.replace(/-/g, "");
  const prefix = `SM-${datePart}-`;
  const latest = await Order.findOne({ orderNumber: { $regex: `^${prefix}` } })
    .sort({ orderNumber: -1 })
    .select("orderNumber")
    .lean();

  let nextSeq = 1;
  if (latest?.orderNumber) {
    const num = Number(latest.orderNumber.split("-").pop());
    if (Number.isFinite(num)) nextSeq = num + 1;
  }
  return `${prefix}${String(nextSeq).padStart(4, "0")}`;
}

export async function getAdminOrders(req, res, next) {
  try {
    const {
      date,
      startDate,
      endDate,
      paymentStatus,
      orderType,
      orderSource,
      search,
      limit,
    } = req.query;
    const filter = {};

    if (date && isValidDateKey(String(date))) {
      filter.istDate = String(date);
    } else if (
      startDate &&
      endDate &&
      isValidDateKey(String(startDate)) &&
      isValidDateKey(String(endDate))
    ) {
      filter.istDate = { $gte: String(startDate), $lte: String(endDate) };
    }

    if (paymentStatus && paymentStatus !== "All") {
      filter.paymentStatus = String(paymentStatus);
    }
    if (orderType && orderType !== "All") {
      filter.orderType = String(orderType);
    }
    if (orderSource && orderSource !== "All") {
      filter.orderSource = String(orderSource);
    }
    if (search && String(search).trim()) {
      const rx = new RegExp(
        String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );
      filter.$or = [
        { orderNumber: rx },
        { customerName: rx },
        { customerPhone: rx },
        { deliveryAddress: rx },
        { seatLabel: rx },
        { seatCodes: rx },
        { "items.name": rx },
      ];
    }

    const maxDocs = Math.min(250, Math.max(10, Number(limit) || 100));
    const [orders, onlineTotalCount, onlinePendingCount] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).limit(maxDocs).lean(),
      Order.countDocuments({ orderSource: "Customer Online" }),
      Order.countDocuments({
        orderSource: "Customer Online",
        status: { $ne: "Cancelled" },
        $or: [{ paymentStatus: "Pending" }, { status: "Preparing" }],
      }),
    ]);

    return res.json({
      orders,
      onlineTotalCount,
      onlinePendingCount,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getOrderById(req, res, next) {
  try {
    const order = await Order.findById(req.params.id).lean();
    if (!order) return res.status(404).json({ message: "Order not found" });
    return res.json({ order });
  } catch (err) {
    return next(err);
  }
}

export async function createOrder(req, res, next) {
  try {
    const {
      items: rawItems,
      customerName = "",
      customerPhone = "",
      deliveryAddress = "",
      orderType = "Dine-in",
      paymentMethod = "Cash",
      paymentStatus = "Paid",
      idempotencyKey,
      orderDate,
      seatLabel = "",
      tableNumbers = [],
      seatCodes = [],
      combinedGroupId = "",
      notes = "",
    } = req.body || {};

    if (idempotencyKey) {
      const existing = await Order.findOne({
        idempotencyKey: String(idempotencyKey),
      }).lean();
      if (existing) {
        const wa = buildCustomerToAdminWhatsAppUrl(existing);
        return res.status(200).json({
          order: existing,
          deduplicated: true,
          whatsappUrl: wa.whatsappUrl,
          adminWhatsappNumber: wa.adminPhone,
          whatsappMessage: wa.messageText,
          automatedSent: false,
        });
      }
    }

    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      return res
        .status(400)
        .json({ message: "Add at least one food item to create an order" });
    }

    const snapshotItems = [];
    for (const raw of rawItems) {
      const quantity = Math.max(1, Math.floor(Number(raw.quantity) || 1));

      if (raw.foodId) {
        const food = await Food.findById(raw.foodId).lean();
        if (!food) {
          return res
            .status(400)
            .json({ message: "Selected food item no longer exists" });
        }
        const unitPrice = Number(food.price);
        snapshotItems.push({
          foodId: food._id,
          name: food.name,
          category: food.category,
          unitPrice,
          quantity,
          itemTotal: Math.round(unitPrice * quantity * 100) / 100,
          isCustom: false,
          seatCode: String(raw.seatCode || "").trim(),
        });
      } else {
        const customName = String(raw.name || "").trim();
        const customPrice = Number(raw.unitPrice);
        if (!customName || /\bbeef\b/i.test(customName)) {
          return res
            .status(400)
            .json({ message: "Valid custom food item name is required" });
        }
        if (!Number.isFinite(customPrice) || customPrice < 0) {
          return res
            .status(400)
            .json({ message: "Valid unit price is required for custom item" });
        }
        snapshotItems.push({
          foodId: null,
          name: customName,
          category: String(raw.category || "Custom Item").trim(),
          unitPrice: Math.round(customPrice * 100) / 100,
          quantity,
          itemTotal: Math.round(customPrice * quantity * 100) / 100,
          isCustom: true,
          seatCode: String(raw.seatCode || "").trim(),
        });
      }
    }

    const grandTotal =
      Math.round(snapshotItems.reduce((sum, it) => sum + it.itemTotal, 0) * 100) /
      100;

    const istDateKey =
      orderDate && isValidDateKey(String(orderDate))
        ? String(orderDate)
        : getISTDateKey();

    let createdAtOverride;
    if (
      orderDate &&
      isValidDateKey(String(orderDate)) &&
      orderDate !== getISTDateKey()
    ) {
      createdAtOverride = istRangeToUTC(orderDate).startUtc;
    }

    const status =
      paymentStatus === "Cancelled" || paymentStatus === "Refunded"
        ? "Cancelled"
        : "Completed";

    const cleanTableNumbers = Array.isArray(tableNumbers)
      ? Array.from(
          new Set(
            tableNumbers
              .map((n) => Math.floor(Number(n)))
              .filter((n) => Number.isFinite(n) && n >= 1)
          )
        ).sort((a, b) => a - b)
      : [];

    const itemSeatCodes = snapshotItems
      .map((it) => it.seatCode)
      .filter(Boolean);
    const cleanSeatCodes = Array.from(
      new Set([
        ...(Array.isArray(seatCodes)
          ? seatCodes.map((s) => String(s).trim()).filter(Boolean)
          : []),
        ...itemSeatCodes,
      ])
    );

    let resolvedSeatLabel = String(seatLabel).trim();
    if (!resolvedSeatLabel && (cleanTableNumbers.length > 0 || cleanSeatCodes.length > 0)) {
      if (cleanTableNumbers.length > 1) {
        const tText = cleanTableNumbers.map((n) => `Table ${n}`).join(" + ");
        resolvedSeatLabel =
          cleanSeatCodes.length > 0
            ? `${tText} (Seats: ${cleanSeatCodes.join(", ")})`
            : `${tText} (Combined)`;
      } else if (cleanSeatCodes.length > 0) {
        resolvedSeatLabel = `Table ${cleanSeatCodes.join(", ")}`;
      } else {
        resolvedSeatLabel = `Table ${cleanTableNumbers[0]}`;
      }
    }

    let created = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const orderNumber = await generateUniqueOrderNumber(istDateKey);
      try {
        created = await Order.create({
          orderNumber,
          idempotencyKey: idempotencyKey ? String(idempotencyKey) : undefined,
          items: snapshotItems,
          grandTotal,
          customerName: String(customerName).trim(),
          customerPhone: String(customerPhone).trim(),
          deliveryAddress: String(deliveryAddress).trim(),
          orderSource: "Admin POS",
          orderType,
          paymentMethod,
          paymentStatus,
          status,
          istDate: istDateKey,
          seatLabel: resolvedSeatLabel,
          tableNumbers: cleanTableNumbers,
          seatCodes: cleanSeatCodes,
          combinedGroupId: String(combinedGroupId || "").trim(),
          notes: String(notes).trim(),
          ...(createdAtOverride ? { createdAt: createdAtOverride } : {}),
        });
        break;
      } catch (err) {
        if (err.code !== 11000 || attempt === 2) throw err;
      }
    }

    if (orderType === "Dine-in" && cleanTableNumbers.length > 0) {
      await syncTablesAfterOrderChange(cleanTableNumbers, istDateKey);
    }

    return res.status(201).json({ order: created });
  } catch (err) {
    return next(err);
  }
}

/**
 * Customer Online Delivery Booking endpoint (`POST /api/public/orders`).
 * Resolves dishes strictly from MongoDB to protect menu prices & writes an immutable snapshot.
 */
export async function createPublicOnlineOrder(req, res, next) {
  try {
    const {
      items: rawItems,
      customerName = "",
      customerPhone = "",
      deliveryAddress = "",
      paymentMethod = "Cash",
      notes = "",
      idempotencyKey,
    } = req.body || {};

    if (idempotencyKey) {
      const existing = await Order.findOne({
        idempotencyKey: String(idempotencyKey),
      }).lean();
      if (existing) {
        const wa = buildCustomerToAdminWhatsAppUrl(existing);
        return res.status(200).json({
          order: existing,
          deduplicated: true,
          whatsappUrl: wa.whatsappUrl,
          adminWhatsappNumber: wa.adminPhone,
          whatsappMessage: wa.messageText,
          automatedSent: false,
        });
      }
    }

    const cleanName = String(customerName).trim();
    const cleanPhone = String(customerPhone).trim();
    const cleanAddress = String(deliveryAddress).trim();

    if (!cleanName) {
      return res.status(400).json({ message: "Please enter your name" });
    }
    if (!cleanPhone || cleanPhone.length < 6) {
      return res
        .status(400)
        .json({ message: "Please enter a valid contact phone number" });
    }
    if (!cleanAddress) {
      return res
        .status(400)
        .json({ message: "Please enter your delivery address" });
    }
    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      return res
        .status(400)
        .json({ message: "Select at least one dish for online delivery" });
    }

    const snapshotItems = [];
    for (const raw of rawItems) {
      const quantity = Math.max(1, Math.min(25, Math.floor(Number(raw.quantity) || 1)));
      const lookupId = raw.foodId || raw.id || raw.slug;
      if (!lookupId) {
        return res.status(400).json({ message: "Dish identifier missing" });
      }

      const orClauses = [{ slug: String(lookupId).toLowerCase() }];
      if (mongoose.isValidObjectId(lookupId)) {
        orClauses.push({ _id: lookupId });
      }

      const food = await Food.findOne({
        $or: orClauses,
        isAvailable: true,
      }).lean();

      if (!food) {
        return res.status(400).json({
          message: `Sorry, one of the selected dishes is currently unavailable.`,
        });
      }

      const unitPrice = Number(food.price);
      snapshotItems.push({
        foodId: food._id,
        name: food.name,
        category: food.category,
        unitPrice,
        quantity,
        itemTotal: Math.round(unitPrice * quantity * 100) / 100,
        isCustom: false,
      });
    }

    const grandTotal =
      Math.round(snapshotItems.reduce((sum, it) => sum + it.itemTotal, 0) * 100) /
      100;
    const istDateKey = getISTDateKey();
    const validMethod = ["Cash", "UPI", "Card"].includes(paymentMethod)
      ? paymentMethod
      : "Cash";

    let created = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const orderNumber = await generateUniqueOrderNumber(istDateKey);
      try {
        created = await Order.create({
          orderNumber,
          idempotencyKey: idempotencyKey ? String(idempotencyKey) : undefined,
          items: snapshotItems,
          grandTotal,
          customerName: cleanName,
          customerPhone: cleanPhone,
          deliveryAddress: cleanAddress,
          orderSource: "Customer Online",
          orderType: "Delivery",
          paymentMethod: validMethod,
          paymentStatus: "Pending",
          status: "Preparing",
          istDate: istDateKey,
          notes: String(notes).trim(),
        });
        break;
      } catch (err) {
        if (err.code !== 11000 || attempt === 2) throw err;
      }
    }

    const wa = await dispatchAutomatedAdminWhatsApp(created);

    return res.status(201).json({
      message: "Your online delivery order has been placed!",
      order: created,
      whatsappUrl: wa.whatsappUrl,
      adminWhatsappNumber: wa.adminPhone,
      whatsappMessage: wa.messageText,
      automatedSent: wa.automatedSent,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    const { paymentStatus, paymentMethod, status } = req.body || {};
    if (paymentStatus) {
      order.paymentStatus = paymentStatus;
      if (paymentStatus === "Cancelled" || paymentStatus === "Refunded") {
        order.status = "Cancelled";
      } else if (paymentStatus === "Paid" && order.status !== "Completed") {
        order.status = "Completed";
      } else if (order.status === "Cancelled") {
        order.status = "Completed";
      }
    }
    if (paymentMethod) order.paymentMethod = paymentMethod;
    if (status) {
      order.status = status;
      if (status === "Cancelled" && order.paymentStatus === "Paid") {
        order.paymentStatus = "Refunded";
      }
    }

    await order.save();
    if (order.orderType === "Dine-in" && order.tableNumbers?.length) {
      await syncTablesAfterOrderChange(order.tableNumbers, order.istDate);
    }
    return res.json({ order });
  } catch (err) {
    return next(err);
  }
}

export async function deleteOrder(req, res, next) {
  try {
    const order = await Order.findByIdAndDelete(req.params.id).lean();
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.orderType === "Dine-in" && order.tableNumbers?.length) {
      await syncTablesAfterOrderChange(order.tableNumbers, order.istDate);
    }
    return res.json({ message: `Deleted order ${order.orderNumber}`, id: req.params.id });
  } catch (err) {
    return next(err);
  }
}
