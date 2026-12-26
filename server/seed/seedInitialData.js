import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { connectDatabase } from "../config/db.js";
import { FOOD_UPLOADS_DIR } from "../config/cloudinary.js";
import { Admin } from "../models/Admin.js";
import { Food } from "../models/Food.js";
import { GalleryPhoto } from "../models/GalleryPhoto.js";
import { Review } from "../models/Review.js";
import { getISTDateKey } from "../utils/timezone.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

const FRONTEND_FOODS_DIR = path.resolve(__dirname, "..", "..", "src", "assets", "foods");

const INITIAL_FOODS = [
  {
    slug: "basmati-chicken-biryani-combo",
    name: "Basmati Chicken Biryani Combo",
    price: 180,
    category: "Biryani",
    bookSectionId: "biryani",
    imageFile: "biryani-lollipop-combo.webp",
    shortDescription: "Basmati chicken biryani with 1 boiled egg, onion raita, brinjal thokku & 2 pc chicken lollipop.",
    fullDescription: "Signature Madurai value feast: fragrant Basmati Chicken Biryani accompanied by 1 boiled egg, cool curd onion raita, tangy brinjal thokku, and 2 crispy spiced Chicken Lollipops.",
    dietary: ["Value Combo", "Best Seller"],
    prepTime: "20 mins",
    servingNote: "Includes Egg, Raita, Brinjal Thokku & 2 Lollipops",
    isSignature: true,
    sortOrder: 1,
  },
  {
    slug: "chicken-fried-rice-lollipop-3-pcs",
    name: "Chicken Fried Rice + Lollipop (3 Pcs)",
    price: 200,
    category: "Special Dishes",
    bookSectionId: "biryani",
    imageFile: "fried-rice-lollipop.webp",
    shortDescription: "Wok-tossed chicken fried rice served hot with 3 crispy crimson chicken lollipops.",
    fullDescription: "Fragrant basmati rice wok-tossed over high flame with shredded chicken, egg, spring onions, and cracked pepper, paired with 3 crunchy Chicken Lollipops.",
    dietary: ["Combo", "Wok Special"],
    prepTime: "18 mins",
    servingNote: "Includes 3 Pc Chicken Lollipops",
    isSignature: true,
    sortOrder: 2,
  },
  {
    slug: "chicken-noodles-lollipop-3-pcs",
    name: "Chicken Noodles + Lollipop (3 Pcs)",
    price: 200,
    category: "Special Dishes",
    bookSectionId: "biryani",
    imageFile: "noodles-lollipop.webp",
    shortDescription: "Smoky street-style chicken noodles paired with 3 crispy spiced chicken lollipops.",
    fullDescription: "Springy street-style chicken noodles seared in soy, garlic, crisp vegetables, and black pepper alongside 3 crispy red Chicken Lollipops.",
    dietary: ["Combo", "Wok Special"],
    prepTime: "18 mins",
    servingNote: "Includes 3 Pc Chicken Lollipops",
    isSignature: false,
    sortOrder: 3,
  },
  {
    slug: "malai-kebab-5-pcs",
    name: "Malai Kebab (5 Pcs)",
    price: 99,
    category: "Starters",
    bookSectionId: "chicken-starters",
    imageFile: "malai-kebab.webp",
    shortDescription: "5 succulent creamy white char-grilled chicken kebabs marinated in fresh cream & spices.",
    fullDescription: "Five tender boneless chicken bites marinated overnight in rich cream, hung curd, white pepper, and cardamom, then roasted golden over glowing charcoal.",
    dietary: ["5 Pieces", "Creamy"],
    prepTime: "16 mins",
    servingNote: "Served with mint chutney & onion rings",
    isSignature: true,
    sortOrder: 4,
  },
  {
    slug: "chicken-tikka-5-pcs",
    name: "Chicken Tikka (5 Pcs)",
    price: 99,
    category: "Starters",
    bookSectionId: "chicken-starters",
    imageFile: "chicken-tikka.webp",
    shortDescription: "5 smoky spiced red chicken tikka pieces roasted in clay tandoor & brushed with butter.",
    fullDescription: "Five juicy boneless chicken chunks steeped in Kashmiri chilli, yoghurt, ginger-garlic, and roasted cumin, flame-kissed to smoky perfection.",
    dietary: ["5 Pieces", "Smoky"],
    prepTime: "16 mins",
    servingNote: "Served with fresh lime & mint dip",
    isSignature: false,
    sortOrder: 5,
  },
  {
    slug: "hariyali-kebab-5-pcs",
    name: "Hariyali Kebab (5 Pcs)",
    price: 99,
    category: "Starters",
    bookSectionId: "chicken-starters",
    imageFile: "hariyali-kebab.webp",
    shortDescription: "5 vibrant coriander-mint & green chilli marinated charcoal chicken kebabs.",
    fullDescription: "Five flavour-packed green herb chicken kebabs marinated with fresh mint, cilantro, green chillies, and toasted spices, grilled juicy inside.",
    dietary: ["5 Pieces", "Herb Grill"],
    prepTime: "16 mins",
    servingNote: "Garnished with red onions & mint chutney",
    isSignature: false,
    sortOrder: 6,
  },
  {
    slug: "reshmi-kebab-5-pcs",
    name: "Reshmi Kebab (5 Pcs)",
    price: 99,
    category: "Starters",
    bookSectionId: "chicken-starters",
    imageFile: "reshmi-kebab.webp",
    shortDescription: "5 silky golden-spiced boneless chicken kebabs glazed with ghee & mild herbs.",
    fullDescription: "Melt-in-the-mouth chicken morsels marinated in cashew paste, cream, ginger, and aromatic white spices, charcoal-grilled till delicately golden.",
    dietary: ["5 Pieces", "Classic"],
    prepTime: "16 mins",
    servingNote: "Served warm with green chutney",
    isSignature: false,
    sortOrder: 7,
  },
  {
    slug: "butter-chicken-gravy-500ml-mini-naan",
    name: "Butter Chicken Gravy (500ml) + Mini Naan",
    price: 200,
    category: "Chicken",
    bookSectionId: "chicken-mains",
    imageFile: "butter-chicken-naan.webp",
    shortDescription: "Velvety spiced tomato-butter chicken gravy (500ml) served with 1 warm Mini Naan Roti.",
    fullDescription: "Char-grilled chicken pieces simmered in a luscious velvety tomato-cashew-butter gravy with kasuri methi (500ml tub), accompanied by 1 soft buttered Mini Naan.",
    dietary: ["500ml Combo", "Creamy"],
    prepTime: "20 mins",
    servingNote: "Includes 500ml Gravy + 1 Mini Naan Roti",
    isSignature: true,
    sortOrder: 8,
  },
  {
    slug: "kadai-chicken-gravy-500ml-mini-naan",
    name: "Kadai Chicken Gravy (500ml) + Mini Naan",
    price: 200,
    category: "Chicken",
    bookSectionId: "chicken-mains",
    imageFile: "kadai-chicken-naan.webp",
    shortDescription: "Aromatic roasted-coriander & pepper Kadai Chicken (500ml) with 1 warm Mini Naan Roti.",
    fullDescription: "Tender chicken cooked with freshly pounded coriander seeds, whole red chillies, bell peppers, and onions in thick kadai gravy (500ml), served with 1 Mini Naan.",
    dietary: ["500ml Combo", "Spicy"],
    prepTime: "20 mins",
    servingNote: "Includes 500ml Gravy + 1 Mini Naan Roti",
    isSignature: false,
    sortOrder: 9,
  },
  {
    slug: "chettinad-chicken-gravy-500ml-mini-naan",
    name: "Chettinad Chicken Gravy (500ml) + Mini Naan",
    price: 200,
    category: "Chicken",
    bookSectionId: "chicken-mains",
    imageFile: "chettinad-gravy-naan.webp",
    shortDescription: "Stone-ground Karaikudi Chettinad gravy (500ml) paired with 1 warm Mini Naan Roti.",
    fullDescription: "Rich peppery Chettinad chicken curry slow-cooked with roasted spices, curry leaves, and coconut (500ml), paired with 1 soft blistered Mini Naan Roti.",
    dietary: ["500ml Combo", "Signature"],
    prepTime: "20 mins",
    servingNote: "Includes 500ml Gravy + 1 Mini Naan Roti",
    isSignature: false,
    sortOrder: 10,
  },
  {
    slug: "tandoori-half-egg-rice-noodles-500g",
    name: "Tandoori Half + Egg Rice / Noodles (500g)",
    price: 300,
    category: "Grill",
    bookSectionId: "grill-combos",
    imageFile: "tandoori-combo.webp",
    shortDescription: "Half smoky Tandoori Chicken paired with 500g Egg Fried Rice or Egg Noodles.",
    fullDescription: "Half clay-oven Tandoori Chicken marinated in spiced curd and Kashmiri chilli, served alongside 500g of your choice of wok-tossed Egg Rice or Egg Noodles.",
    dietary: ["Half Combo", "500g"],
    prepTime: "22 mins",
    servingNote: "Choose Egg Rice or Egg Noodles (500g)",
    isSignature: true,
    sortOrder: 11,
  },
  {
    slug: "grill-half-egg-rice-noodles-500g",
    name: "Grill Half + Egg Rice / Noodles (500g)",
    price: 300,
    category: "Grill",
    bookSectionId: "grill-combos",
    imageFile: "grill-combo.webp",
    shortDescription: "Half rotisserie Grill Chicken served with 500g Egg Fried Rice or Egg Noodles.",
    fullDescription: "Juicy herb-and-pepper roasted Half Grill Chicken basted with spiced butter, paired with 500g sizzling Egg Fried Rice or Egg Noodles.",
    dietary: ["Half Combo", "500g"],
    prepTime: "22 mins",
    servingNote: "Choose Egg Rice or Egg Noodles (500g)",
    isSignature: false,
    sortOrder: 12,
  },
  {
    slug: "bbq-half-egg-rice-noodles-500g",
    name: "BBQ Half + Egg Rice / Noodles (500g)",
    price: 300,
    category: "Grill",
    bookSectionId: "grill-combos",
    imageFile: "bbq-combo.webp",
    shortDescription: "Half charcoal-glazed BBQ Chicken served with 500g Egg Fried Rice or Egg Noodles.",
    fullDescription: "Half smoky charcoal-barbecued chicken brushed with pepper-garlic glaze, paired with 500g Egg Fried Rice or street-style Egg Noodles.",
    dietary: ["Half Combo", "500g"],
    prepTime: "22 mins",
    servingNote: "Choose Egg Rice or Egg Noodles (500g)",
    isSignature: false,
    sortOrder: 13,
  },
  {
    slug: "tandoori-full-egg-rice-noodles-750g",
    name: "Tandoori Full + Egg Rice / Noodles (750g)",
    price: 550,
    category: "Grill",
    bookSectionId: "grill-combos",
    imageFile: "tandoori-combo.webp",
    shortDescription: "Full Whole Tandoori Chicken feast with 750g Egg Fried Rice or Egg Noodles.",
    fullDescription: "Whole clay-oven roasted Tandoori Chicken carved to share, paired with a generous 750g portion of Egg Fried Rice or Egg Noodles.",
    dietary: ["Full Feast", "750g"],
    prepTime: "26 mins",
    servingNote: "Choose Egg Rice or Egg Noodles (750g)",
    isSignature: false,
    sortOrder: 14,
  },
  {
    slug: "grill-full-egg-rice-noodles-750g",
    name: "Grill Full + Egg Rice / Noodles (750g)",
    price: 550,
    category: "Grill",
    bookSectionId: "grill-combos",
    imageFile: "grill-combo.webp",
    shortDescription: "Full Whole Grill Chicken feast with 750g Egg Fried Rice or Egg Noodles.",
    fullDescription: "Whole flame-grilled spice-basted Grill Chicken served hot with a generous 750g portion of Egg Fried Rice or Egg Noodles for family dining.",
    dietary: ["Full Feast", "750g"],
    prepTime: "26 mins",
    servingNote: "Choose Egg Rice or Egg Noodles (750g)",
    isSignature: false,
    sortOrder: 15,
  },
  {
    slug: "bbq-full-egg-rice-noodles-750g",
    name: "BBQ Full + Egg Rice / Noodles (750g)",
    price: 550,
    category: "Grill",
    bookSectionId: "grill-combos",
    imageFile: "bbq-combo.webp",
    shortDescription: "Full Whole BBQ Chicken feast with 750g Egg Fried Rice or Egg Noodles.",
    fullDescription: "Whole smoky glazed BBQ Chicken flame-charred to perfection and paired with 750g Egg Fried Rice or Egg Noodles.",
    dietary: ["Full Feast", "750g"],
    prepTime: "26 mins",
    servingNote: "Choose Egg Rice or Egg Noodles (750g)",
    isSignature: false,
    sortOrder: 16,
  },
  {
    slug: "parotta-5-egg-thokku",
    name: "Parotta (5 Pcs) + Egg Thokku",
    price: 100,
    category: "Parotta",
    bookSectionId: "country-and-parotta",
    imageFile: "parotta-egg-thokku.webp",
    shortDescription: "5 flaky layered Madurai parottas served with rich caramelized Egg Thokku.",
    fullDescription: "Five freshly griddled flaky layered parottas paired with slow-simmered Madurai onion-tomato Egg Thokku masala and boiled eggs.",
    dietary: ["5 Parottas", "Value Combo"],
    prepTime: "15 mins",
    servingNote: "Includes 5 Parottas + Egg Thokku",
    isSignature: true,
    sortOrder: 17,
  },
  {
    slug: "parotta-10-chicken-wings-thokku",
    name: "Parotta (10 Pcs) + Chicken Wings Thokku",
    price: 200,
    category: "Parotta",
    bookSectionId: "country-and-parotta",
    imageFile: "parotta-wings-thokku.webp",
    shortDescription: "Family pack of 10 flaky Madurai parottas paired with peppery Chicken Wings Thokku.",
    fullDescription: "Ten hand-tossed flaky Madurai parottas served alongside spicy, slow-roasted Chicken Wings Thokku cooked with small onions, crushed pepper, and curry leaves.",
    dietary: ["10 Parottas", "Family Combo"],
    prepTime: "20 mins",
    servingNote: "Includes 10 Parottas + Chicken Wings Thokku",
    isSignature: false,
    sortOrder: 18,
  },
];

const INITIAL_REVIEWS = [
  {
    name: "Karthik Sundaram",
    handle: "@karthik_foodie",
    dish: "Basmati Chicken Biryani Combo",
    rating: 5,
    message: "Fragrant basmati biryani with egg, brinjal thokku & crispy lollipops for ₹180 — unbeatable Madurai value!",
    status: "approved",
    verified: true,
  },
  {
    name: "Priya Nair",
    handle: "@priyadines",
    dish: "Tandoori Half + Egg Rice / Noodles (500g)",
    rating: 5,
    message: "Smoky half tandoori paired with 500g egg fried rice easily feeds two. Fresh and piping hot.",
    status: "approved",
    verified: true,
  },
  {
    name: "Daniel Tan",
    handle: "@daniel_sg",
    dish: "Malai Kebab (5 Pcs)",
    rating: 5,
    message: "Soft, juicy Malai Kebab and Hariyali Kebab at ₹99 per plate — crisp mint chutney seals the deal!",
    status: "approved",
    verified: true,
  },
  {
    name: "Meena Raman",
    handle: "@meenacooks",
    dish: "Butter Chicken Gravy (500ml) + Mini Naan",
    rating: 5,
    message: "Thick 500ml Butter Chicken tub with soft buttered mini naan. Rich, warming, and balanced to perfection.",
    status: "approved",
    verified: true,
  },
  {
    name: "Farhan Idris",
    handle: "@farhaneats",
    dish: "Chicken Fried Rice + Lollipop (3 Pcs)",
    rating: 5,
    message: "Ordered Fried Rice + Lollipop and Parotta + Egg Thokku straight from the menu book — super tasty!",
    status: "approved",
    verified: true,
  },
  {
    name: "Ananya Shankar",
    handle: "@ananya_sg",
    dish: "Parotta (5 Pcs) + Egg Thokku",
    rating: 5,
    message: "Flaky hot parottas with spicy Egg Thokku that tastes straight out of Madurai.",
    status: "approved",
    verified: true,
  },
];

export async function ensureInitialData() {
  const adminUsername = (process.env.ADMIN_USERNAME || "admin").toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD || "SingaporeMess@2026";
  const existingAdmin = await Admin.findOne({ username: adminUsername });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await Admin.create({
      username: adminUsername,
      passwordHash,
      name: "Singapore Mess Admin",
      role: "admin",
    });
    console.log(`[Seed] Created initial admin user "${adminUsername}"`);
  }

  for (const item of INITIAL_FOODS) {
    const src = path.join(FRONTEND_FOODS_DIR, item.imageFile);
    const dst = path.join(FOOD_UPLOADS_DIR, item.imageFile);
    if (fs.existsSync(src) && !fs.existsSync(dst)) {
      await fs.promises.copyFile(src, dst);
    }
  }

  const foodCount = await Food.countDocuments();
  if (foodCount === 0) {
    await Food.insertMany(
      INITIAL_FOODS.map((f) => ({
        slug: f.slug,
        name: f.name,
        price: f.price,
        currency: "₹",
        category: f.category,
        bookSectionId: f.bookSectionId,
        shortDescription: f.shortDescription,
        fullDescription: f.fullDescription,
        dietary: f.dietary,
        prepTime: f.prepTime,
        servingNote: f.servingNote,
        image: `/uploads/foods/${f.imageFile}`,
        imagePublicId: "",
        isAvailable: true,
        isSignature: f.isSignature,
        sortOrder: f.sortOrder,
      }))
    );
    console.log(`[Seed] Inserted ${INITIAL_FOODS.length} Singapore Mess menu dishes`);
  }

  const reviewCount = await Review.countDocuments();
  if (reviewCount === 0) {
    const todayIST = getISTDateKey();
    await Review.insertMany(
      INITIAL_REVIEWS.map((r) => ({
        ...r,
        istDate: todayIST,
      }))
    );
    console.log(`[Seed] Inserted ${INITIAL_REVIEWS.length} approved initial reviews`);
  }

  const galleryCount = await GalleryPhoto.countDocuments();
  if (galleryCount === 0) {
    const INITIAL_GALLERY = [
      { title: "Basmati Chicken Biryani Combo", tag: "Biryani & Lollipop", spanSize: "featured", image: "/uploads/foods/biryani-lollipop-combo.webp", sortOrder: 1 },
      { title: "Tandoori + Egg Rice / Noodles", tag: "Tandoori Combo", spanSize: "standard", image: "/uploads/foods/tandoori-combo.webp", sortOrder: 2 },
      { title: "Malai & Reshmi Kebabs (5 Pcs)", tag: "₹99 Charcoal Kebabs", spanSize: "standard", image: "/uploads/foods/malai-kebab.webp", sortOrder: 3 },
      { title: "Chicken Fried Rice + Lollipop", tag: "Wok Combo", spanSize: "standard", image: "/uploads/foods/fried-rice-lollipop.webp", sortOrder: 4 },
      { title: "Butter Chicken Gravy + Mini Naan", tag: "500ml Gravy Combo", spanSize: "standard", image: "/uploads/foods/butter-chicken-naan.webp", sortOrder: 5 },
      { title: "BBQ Chicken + Egg Noodles", tag: "BBQ Combo", spanSize: "wide", image: "/uploads/foods/bbq-combo.webp", sortOrder: 6 },
      { title: "Parotta (5 Pcs) + Egg Thokku", tag: "Madurai Parotta", spanSize: "wide", image: "/uploads/foods/parotta-egg-thokku.webp", sortOrder: 7 },
      { title: "Hariyali & Chicken Tikka (5 Pcs)", tag: "₹99 Kebabs", spanSize: "wide", image: "/uploads/foods/hariyali-kebab.webp", sortOrder: 8 },
    ];
    await GalleryPhoto.insertMany(INITIAL_GALLERY);
    console.log(`[Seed] Inserted ${INITIAL_GALLERY.length} initial gallery photos`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  connectDatabase(process.env.MONGODB_URI)
    .then(ensureInitialData)
    .then(() => {
      console.log("[Seed] Complete.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("[Seed] Failed:", err);
      process.exit(1);
    });
}
