import { Food, FOOD_CATEGORIES } from "../models/Food.js";
import { saveFoodImage, removeStoredImage } from "../config/cloudinary.js";

const CANONICAL_BOOK_SECTIONS = [
  {
    id: "biryani",
    title: "Biryani & Wok Combos",
    subtitle: "Basmati biryani, fried rice & noodles with lollipops",
  },
  {
    id: "chicken-starters",
    title: "Charcoal Kebabs & Tikka",
    subtitle: "5-piece flame-grilled specials at ₹99",
  },
  {
    id: "chicken-mains",
    title: "Chicken Gravies + Naan",
    subtitle: "500ml rich gravies paired with Mini Naan Roti",
  },
  {
    id: "grill-combos",
    title: "Tandoori, Grill & BBQ",
    subtitle: "Half (500g) & Full (750g) Egg Rice / Noodles combos",
  },
  {
    id: "mutton-specials",
    title: "Mutton Specials",
    subtitle: "Slow-braised cuts, dry roasts & rich gravies",
  },
  {
    id: "seafood",
    title: "Seafood",
    subtitle: "Fresh coastal catch, tawa fries & tangy masalas",
  },
  {
    id: "traditional-curries",
    title: "Traditional Specials",
    subtitle: "Homestyle village curries & spiced egg roasts",
  },
  {
    id: "country-and-parotta",
    title: "Parotta & Thokku Combos",
    subtitle: "Flaky Madurai parottas with Egg & Wings Thokku",
  },
];

const CATEGORY_TO_SECTION_META = {
  Biryani: { id: "biryani", title: "Biryani & Wok Combos", subtitle: "Basmati biryani, fried rice & noodles with lollipops" },
  Starters: { id: "chicken-starters", title: "Charcoal Kebabs & Tikka", subtitle: "5-piece flame-grilled specials at ₹99" },
  Chicken: { id: "chicken-mains", title: "Chicken Gravies + Naan", subtitle: "500ml rich gravies paired with Mini Naan Roti" },
  Grill: { id: "grill-combos", title: "Tandoori, Grill & BBQ", subtitle: "Half (500g) & Full (750g) Egg Rice / Noodles combos" },
  Mutton: { id: "mutton-specials", title: "Mutton Specials", subtitle: "Slow-braised cuts, dry roasts & rich gravies" },
  Seafood: { id: "seafood", title: "Seafood", subtitle: "Fresh coastal catch, tawa fries & tangy masalas" },
  "South Indian": { id: "traditional-curries", title: "Traditional Specials", subtitle: "Homestyle village curries & spiced egg roasts" },
  Parotta: { id: "country-and-parotta", title: "Parotta & Thokku Combos", subtitle: "Flaky Madurai parottas with Egg & Wings Thokku" },
  Dosa: { id: "dosa-cat", title: "Dosa", subtitle: "Crisp tawa dosas & curry accompaniments" },
  Shawarma: { id: "shawarma-cat", title: "Shawarma", subtitle: "Spit-roasted spice wraps & house garlic cream" },
  "Special Dishes": { id: "biryani", title: "Biryani & Wok Combos", subtitle: "Basmati biryani, fried rice & noodles with lollipops" },
  Beverages: { id: "beverages-cat", title: "Beverages", subtitle: "Filter coffee, rose milk & spiced coolers" },
  Other: { id: "other-cat", title: "Other Specials", subtitle: "Kitchen specials & accompaniments" },
};

function makeSlug(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function assertNoBeefContent(...fields) {
  const combined = fields.map((f) => String(f || "")).join(" ").toLowerCase();
  if (/\bbeef\b|\bsteak\b|\bveal\b/.test(combined)) {
    const err = new Error("Beef items or descriptions are strictly excluded on this menu");
    err.status = 400;
    throw err;
  }
}

function formatFoodForClient(doc) {
  return {
    id: doc.slug || String(doc._id),
    _id: String(doc._id),
    slug: doc.slug,
    name: doc.name,
    shortDescription: doc.shortDescription || doc.fullDescription || "Traditional Tamil Nadu delicacy",
    fullDescription: doc.fullDescription || doc.shortDescription || "Freshly cooked in our Tamil Nadu kitchen.",
    price: doc.price,
    currency: doc.currency || "₹",
    category: doc.category,
    bookSectionId: doc.bookSectionId || null,
    image: doc.image,
    dietary: Array.isArray(doc.dietary) && doc.dietary.length > 0 ? doc.dietary : ["Signature"],
    prepTime: doc.prepTime || "20 mins",
    servingNote: doc.servingNote || "Prepared fresh to order",
    isAvailable: doc.isAvailable,
    isSignature: doc.isSignature,
    sortOrder: doc.sortOrder,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export async function getPublicMenu(_req, res, next) {
  try {
    const docs = await Food.find({ isAvailable: true })
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();

    const foods = docs.map(formatFoodForClient);

    // Group into canonical 7 Menu Book spreads first, then append any additional dynamic admin categories
    const sectionBuckets = new Map();
    for (const base of CANONICAL_BOOK_SECTIONS) {
      sectionBuckets.set(base.id, { ...base, dishes: [] });
    }

    for (const dish of foods) {
      let targetMeta = null;
      if (dish.bookSectionId && sectionBuckets.has(dish.bookSectionId)) {
        targetMeta = sectionBuckets.get(dish.bookSectionId);
      } else if (dish.category === "Starters") {
        // Keep seeded starters on Page 02 if tagged, otherwise also keep consistent Chicken/Starters grouping
        targetMeta = sectionBuckets.get("chicken-starters");
      } else {
        const mapped = CATEGORY_TO_SECTION_META[dish.category] || CATEGORY_TO_SECTION_META.Other;
        if (!sectionBuckets.has(mapped.id)) {
          sectionBuckets.set(mapped.id, { ...mapped, dishes: [] });
        }
        targetMeta = sectionBuckets.get(mapped.id);
      }

      if (targetMeta) {
        targetMeta.dishes.push(dish);
      }
    }

    const nonEmptyCategories = [];
    let pageNumber = 1;
    for (const sec of sectionBuckets.values()) {
      if (sec.dishes.length > 0) {
        nonEmptyCategories.push({
          id: sec.id,
          pageNumber,
          title: sec.title,
          subtitle: sec.subtitle,
          dishes: sec.dishes,
        });
        pageNumber += 1;
      }
    }

    return res.json({
      categories: nonEmptyCategories,
      foods,
      availableCategories: FOOD_CATEGORIES,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminFoods(req, res, next) {
  try {
    const { category, search, availability } = req.query;
    const filter = {};
    if (category && category !== "All") {
      filter.category = category;
    }
    if (availability === "available") filter.isAvailable = true;
    if (availability === "unavailable") filter.isAvailable = false;
    if (search && String(search).trim()) {
      const rx = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ name: rx }, { category: rx }, { shortDescription: rx }];
    }

    const docs = await Food.find(filter).sort({ sortOrder: 1, createdAt: -1 }).lean();
    return res.json({
      foods: docs.map(formatFoodForClient),
      categories: FOOD_CATEGORIES,
    });
  } catch (err) {
    return next(err);
  }
}

export async function createFood(req, res, next) {
  try {
    const name = String(req.body?.name || "").trim();
    const price = Number(req.body?.price);
    const category = String(req.body?.category || "").trim();
    const shortDescription = String(req.body?.shortDescription || req.body?.description || "").trim();
    const fullDescription = String(req.body?.fullDescription || shortDescription).trim();
    const prepTime = String(req.body?.prepTime || "20 mins").trim();
    const servingNote = String(req.body?.servingNote || "Prepared fresh in our Tamil Nadu kitchen").trim();
    const isAvailable =
      req.body?.isAvailable === undefined
        ? true
        : String(req.body.isAvailable) === "true" || req.body.isAvailable === true;
    const isSignature =
      String(req.body?.isSignature) === "true" || req.body?.isSignature === true;

    if (!name) return res.status(400).json({ message: "Food name is required" });
    if (!Number.isFinite(price) || price <= 0) {
      return res.status(400).json({ message: "Valid food price (INR) is required" });
    }
    if (!FOOD_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: "Invalid food category selected" });
    }

    assertNoBeefContent(name, shortDescription, fullDescription);

    let imageUrl = String(req.body?.imageUrl || "").trim();
    let imagePublicId = "";
    if (req.file) {
      const saved = await saveFoodImage(req.file);
      imageUrl = saved.url;
      imagePublicId = saved.publicId;
    }
    if (!imageUrl) {
      return res.status(400).json({ message: "Please upload a food image" });
    }

    const baseSlug = makeSlug(name) || `dish-${Date.now()}`;
    let slug = baseSlug;
    let suffix = 1;
    while (await Food.exists({ slug })) {
      slug = `${baseSlug}-${suffix++}`;
    }

    let dietary = ["Fresh Kitchen"];
    if (req.body?.dietary) {
      try {
        const parsed = Array.isArray(req.body.dietary)
          ? req.body.dietary
          : JSON.parse(req.body.dietary);
        if (Array.isArray(parsed) && parsed.length > 0) {
          dietary = parsed.map((d) => String(d).trim()).filter(Boolean);
        }
      } catch {
        dietary = String(req.body.dietary)
          .split(",")
          .map((d) => d.trim())
          .filter(Boolean);
      }
    }

    const highestOrder = await Food.findOne().sort({ sortOrder: -1 }).select("sortOrder").lean();
    const nextOrder = (highestOrder?.sortOrder || 22) + 1;

    const created = await Food.create({
      name,
      slug,
      price: Math.round(price * 100) / 100,
      currency: "₹",
      category,
      shortDescription: shortDescription || `${name} crafted fresh in our Tamil Nadu kitchen.`,
      fullDescription: fullDescription || shortDescription || `${name} crafted with traditional spices.`,
      dietary,
      prepTime,
      servingNote,
      image: imageUrl,
      imagePublicId,
      isAvailable,
      isSignature,
      sortOrder: nextOrder,
    });

    return res.status(201).json({ food: formatFoodForClient(created) });
  } catch (err) {
    return next(err);
  }
}

export async function updateFood(req, res, next) {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) return res.status(404).json({ message: "Food item not found" });

    const name = req.body?.name !== undefined ? String(req.body.name).trim() : food.name;
    const price = req.body?.price !== undefined ? Number(req.body.price) : food.price;
    const category =
      req.body?.category !== undefined ? String(req.body.category).trim() : food.category;
    const shortDescription =
      req.body?.shortDescription !== undefined
        ? String(req.body.shortDescription).trim()
        : req.body?.description !== undefined
        ? String(req.body.description).trim()
        : food.shortDescription;
    const fullDescription =
      req.body?.fullDescription !== undefined
        ? String(req.body.fullDescription).trim()
        : shortDescription || food.fullDescription;

    if (!name) return res.status(400).json({ message: "Food name cannot be empty" });
    if (!Number.isFinite(price) || price <= 0) {
      return res.status(400).json({ message: "Price must be greater than zero" });
    }
    if (!FOOD_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: "Invalid category" });
    }

    assertNoBeefContent(name, shortDescription, fullDescription);

    if (req.file) {
      const oldPublicId = food.imagePublicId;
      const saved = await saveFoodImage(req.file);
      food.image = saved.url;
      food.imagePublicId = saved.publicId;
      if (oldPublicId) {
        await removeStoredImage(oldPublicId);
      }
    }

    if (req.body?.isAvailable !== undefined) {
      food.isAvailable =
        String(req.body.isAvailable) === "true" || req.body.isAvailable === true;
    }
    if (req.body?.isSignature !== undefined) {
      food.isSignature =
        String(req.body.isSignature) === "true" || req.body.isSignature === true;
    }
    if (req.body?.prepTime !== undefined) {
      food.prepTime = String(req.body.prepTime).trim() || food.prepTime;
    }
    if (req.body?.category !== undefined && req.body.category !== food.category) {
      // Allow moving dynamically onto the newly selected category section
      food.bookSectionId = null;
    }

    food.name = name;
    food.price = Math.round(price * 100) / 100;
    food.category = category;
    food.shortDescription = shortDescription;
    food.fullDescription = fullDescription;

    await food.save();
    return res.json({ food: formatFoodForClient(food) });
  } catch (err) {
    return next(err);
  }
}

export async function toggleFoodAvailability(req, res, next) {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) return res.status(404).json({ message: "Food item not found" });
    food.isAvailable = !food.isAvailable;
    await food.save();
    return res.json({ food: formatFoodForClient(food) });
  } catch (err) {
    return next(err);
  }
}

export async function deleteFood(req, res, next) {
  try {
    const food = await Food.findByIdAndDelete(req.params.id);
    if (!food) return res.status(404).json({ message: "Food item not found" });

    if (food.imagePublicId) {
      await removeStoredImage(food.imagePublicId);
    }

    return res.json({ message: "Food item deleted", id: String(food._id) });
  } catch (err) {
    return next(err);
  }
}
