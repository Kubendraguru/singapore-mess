import singaporeMessLogo from "../assets/singapore-mess-logo.webp";
import menuCardCover from "../assets/menu-card-cover.webp";
import chickenBiryaniImg from "../assets/foods/chicken-biryani.webp";
import muttonBiryaniImg from "../assets/foods/mutton-biryani.webp";
import amburBiryaniImg from "../assets/foods/ambur-biryani.webp";
import dindigulBiryaniImg from "../assets/foods/dindigul-thalappakatti-biryani.webp";
import chicken65Img from "../assets/foods/chicken-65.webp";
import pepperChickenImg from "../assets/foods/pepper-chicken.webp";
import chickenChettinadImg from "../assets/foods/chicken-chettinad.webp";
import chickenChukkaImg from "../assets/foods/chicken-chukka.webp";
import chickenChillyImg from "../assets/foods/chicken-chilly.webp";
import grillChickenImg from "../assets/foods/grill-chicken.webp";
import muttonChukkaImg from "../assets/foods/mutton-chukka.webp";
import muttonVaruvalImg from "../assets/foods/mutton-varuval.webp";
import muttonSukkaImg from "../assets/foods/mutton-sukka.webp";
import muttonKulambuImg from "../assets/foods/mutton-kulambu.webp";
import fishFryImg from "../assets/foods/fish-fry.webp";
import fishMasalaImg from "../assets/foods/fish-masala.webp";
import prawnMasalaImg from "../assets/foods/prawn-masala.webp";
import vanjaramFishFryImg from "../assets/foods/vanjaram-fish-fry.webp";
import kozhiKulambuImg from "../assets/foods/kozhi-kulambu.webp";
import eggRoastImg from "../assets/foods/egg-roast.webp";
import nattuKozhiVaruvalImg from "../assets/foods/nattu-kozhi-varuval.webp";
import chickenKothuParottaImg from "../assets/foods/chicken-kothu-parotta.webp";
import biryaniLollipopComboImg from "../assets/foods/biryani-lollipop-combo.webp";
import malaiKebabImg from "../assets/foods/malai-kebab.webp";
import chickenTikkaImg from "../assets/foods/chicken-tikka.webp";
import hariyaliKebabImg from "../assets/foods/hariyali-kebab.webp";
import reshmiKebabImg from "../assets/foods/reshmi-kebab.webp";
import friedRiceLollipopImg from "../assets/foods/fried-rice-lollipop.webp";
import noodlesLollipopImg from "../assets/foods/noodles-lollipop.webp";
import butterChickenNaanImg from "../assets/foods/butter-chicken-naan.webp";
import kadaiChickenNaanImg from "../assets/foods/kadai-chicken-naan.webp";
import chettinadGravyNaanImg from "../assets/foods/chettinad-gravy-naan.webp";
import tandooriComboImg from "../assets/foods/tandoori-combo.webp";
import grillComboImg from "../assets/foods/grill-combo.webp";
import bbqComboImg from "../assets/foods/bbq-combo.webp";
import parottaEggThokkuImg from "../assets/foods/parotta-egg-thokku.webp";
import parottaWingsThokkuImg from "../assets/foods/parotta-wings-thokku.webp";

export interface Dish {
  id: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  price: number;
  currency: string;
  image: string;
  dietary: string[];
  prepTime: string;
  servingNote: string;
}

export interface MenuCategory {
  id: string;
  pageNumber: number;
  title: string;
  subtitle: string;
  dishes: Dish[];
}

export const BRAND_PLACEHOLDER = {
  logo: singaporeMessLogo,
  menuCardCover,
  eyebrow: "TAMIL NADU NON-VEG COLLECTION",
  title: "SINGAPORE MESS",
  subtitle: "Authentic South Indian Culinary Heritage",
  editionNote:
    "Update branding, dish descriptions, photographs, and prices in src/data/menuData.ts",
};

export const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: "biryani",
    pageNumber: 1,
    title: "Biryani",
    subtitle: "Wood-fired dum & fragrant seeraga samba",
    dishes: [
      {
        id: "chicken-biryani",
        name: "Chicken Biryani",
        shortDescription:
          "Royal blend of aromatic basmati rice, saffron, mint & tender spiced chicken.",
        fullDescription:
          "Long-grain basmati layered with slow-marinated chicken, caramelized shallots, fresh mint, hand-ground biryani spices, and saffron steam-sealed over gentle embers.",
        price: 240,
        currency: "₹",
        image: chickenBiryaniImg,
        dietary: ["Signature", "Chef's Choice"],
        prepTime: "22 mins",
        servingNote: "Served with brinjal thokku & onion raita",
      },
      {
        id: "mutton-biryani",
        name: "Mutton Biryani",
        shortDescription:
          "Rich & flavourful dum biryani with succulent bone-in mutton cuts.",
        fullDescription:
          "Tender pasture-raised mutton slow-braised with ginger, garlic, whole spices, and aged basmati rice for a deep, aromatic Tamil Nadu classic.",
        price: 280,
        currency: "₹",
        image: muttonBiryaniImg,
        dietary: ["Signature"],
        prepTime: "25 mins",
        servingNote: "Served with bone-marrow salna & raita",
      },
      {
        id: "ambur-biryani",
        name: "Ambur Biryani",
        shortDescription:
          "Short-grain seeraga samba cooked with soaked red chilli paste & mint.",
        fullDescription:
          "Authentic North Arcot style biryani prepared with fragrant seeraga samba rice, sun-dried red chilli paste, curd, and tender meat, topped with boiled egg.",
        price: 260,
        currency: "₹",
        image: amburBiryaniImg,
        dietary: ["Spicy", "Traditional"],
        prepTime: "24 mins",
        servingNote: "Accompanied by classic ennai kathirikkai",
      },
      {
        id: "dindigul-thalappakatti-biryani",
        name: "Dindigul Thalappakatti Biryani",
        shortDescription:
          "Peppery seeraga samba rice infused with fresh-ground spices & shallots.",
        fullDescription:
          "Iconic Dindigul recipe using small pearl onions, black pepper, freshly ground whole spices, and short-grain seeraga samba rice bursting with bold flavour.",
        price: 290,
        currency: "₹",
        image: dindigulBiryaniImg,
        dietary: ["Chef's Choice", "Peppery"],
        prepTime: "25 mins",
        servingNote: "Served hot in traditional vessel with raita",
      },
      {
        id: "basmati-chicken-biryani-combo",
        name: "Basmati Chicken Biryani Combo",
        shortDescription:
          "Basmati chicken biryani with 1 boiled egg, onion raita, brinjal thokku & 2 pc chicken lollipop.",
        fullDescription:
          "Signature Madurai value feast: fragrant Basmati Chicken Biryani accompanied by 1 boiled egg, cool curd onion raita, tangy brinjal thokku, and 2 crispy spiced Chicken Lollipops.",
        price: 180,
        currency: "₹",
        image: biryaniLollipopComboImg,
        dietary: ["Value Combo", "Best Seller"],
        prepTime: "20 mins",
        servingNote: "Includes Egg, Raita, Brinjal Thokku & 2 Lollipops",
      },
    ],
  },
  {
    id: "chicken-starters",
    pageNumber: 2,
    title: "Chicken Specials",
    subtitle: "Crisp fries, ₹99 kebabs & lollipop combos",
    dishes: [
      {
        id: "chicken-65",
        name: "Chicken 65",
        shortDescription:
          "Crispy crimson-spiced boneless chicken bites tossed with curry leaves.",
        fullDescription:
          "Iconic Chennai starter marinated in ginger, garlic, Kashmiri red chilli, and curd, flash-fried until crisp and finished with crackling curry leaves and lemon.",
        price: 210,
        currency: "₹",
        image: chicken65Img,
        dietary: ["Classic", "Spicy"],
        prepTime: "15 mins",
        servingNote: "Garnished with red onion rings & lime",
      },
      {
        id: "pepper-chicken",
        name: "Pepper Chicken",
        shortDescription:
          "Bold & peppery dry roast coated in freshly cracked Tellicherry pepper.",
        fullDescription:
          "Juicy chicken morsels slow-tossed in cold-pressed gingelly oil with caramelized small onions, fennel seeds, garlic, and freshly ground black pepper.",
        price: 250,
        currency: "₹",
        image: pepperChickenImg,
        dietary: ["Peppery", "Signature"],
        prepTime: "18 mins",
        servingNote: "Served sizzling with crisp curry leaves",
      },
      {
        id: "chicken-chilly",
        name: "Chicken Chilly",
        shortDescription:
          "Glossy spice-seared chicken tossed with bell peppers, shallots & chillies.",
        fullDescription:
          "High-flame tossed chicken morsels glazed in a fiery garlic-chilli reduction with crunchy capsicum, slit green chillies, and spring onion greens.",
        price: 220,
        currency: "₹",
        image: chickenChillyImg,
        dietary: ["Spicy"],
        prepTime: "16 mins",
        servingNote: "Served hot on black ceramic platter",
      },
      {
        id: "malai-kebab-5-pcs",
        name: "Malai Kebab (5 Pcs)",
        shortDescription:
          "5 succulent creamy white char-grilled chicken kebabs marinated in fresh cream & spices.",
        fullDescription:
          "Five tender boneless chicken bites marinated overnight in rich cream, hung curd, white pepper, and cardamom, then roasted golden over glowing charcoal.",
        price: 99,
        currency: "₹",
        image: malaiKebabImg,
        dietary: ["5 Pieces", "Creamy"],
        prepTime: "16 mins",
        servingNote: "Served with mint chutney & onion rings",
      },
      {
        id: "chicken-tikka-5-pcs",
        name: "Chicken Tikka (5 Pcs)",
        shortDescription:
          "5 smoky spiced red chicken tikka pieces roasted in clay tandoor & brushed with butter.",
        fullDescription:
          "Five juicy boneless chicken chunks steeped in Kashmiri chilli, yoghurt, ginger-garlic, and roasted cumin, flame-kissed to smoky perfection.",
        price: 99,
        currency: "₹",
        image: chickenTikkaImg,
        dietary: ["5 Pieces", "Smoky"],
        prepTime: "16 mins",
        servingNote: "Served with fresh lime & mint dip",
      },
      {
        id: "hariyali-kebab-5-pcs",
        name: "Hariyali Kebab (5 Pcs)",
        shortDescription:
          "5 vibrant coriander-mint & green chilli marinated charcoal chicken kebabs.",
        fullDescription:
          "Five flavour-packed green herb chicken kebabs marinated with fresh mint, cilantro, green chillies, and toasted spices, grilled juicy inside.",
        price: 99,
        currency: "₹",
        image: hariyaliKebabImg,
        dietary: ["5 Pieces", "Herb Grill"],
        prepTime: "16 mins",
        servingNote: "Garnished with red onions & mint chutney",
      },
      {
        id: "reshmi-kebab-5-pcs",
        name: "Reshmi Kebab (5 Pcs)",
        shortDescription:
          "5 silky golden-spiced boneless chicken kebabs glazed with ghee & mild herbs.",
        fullDescription:
          "Melt-in-the-mouth chicken morsels marinated in cashew paste, cream, ginger, and aromatic white spices, charcoal-grilled till delicately golden.",
        price: 99,
        currency: "₹",
        image: reshmiKebabImg,
        dietary: ["5 Pieces", "Classic"],
        prepTime: "16 mins",
        servingNote: "Served warm with green chutney",
      },
      {
        id: "chicken-fried-rice-lollipop-3-pcs",
        name: "Chicken Fried Rice + Lollipop (3 Pcs)",
        shortDescription:
          "Wok-tossed chicken fried rice served hot with 3 crispy crimson chicken lollipops.",
        fullDescription:
          "Fragrant basmati rice wok-tossed over high flame with shredded chicken, egg, spring onions, and cracked pepper, paired with 3 crunchy Chicken Lollipops.",
        price: 200,
        currency: "₹",
        image: friedRiceLollipopImg,
        dietary: ["Combo", "Wok Special"],
        prepTime: "18 mins",
        servingNote: "Includes 3 Pc Chicken Lollipops",
      },
      {
        id: "chicken-noodles-lollipop-3-pcs",
        name: "Chicken Noodles + Lollipop (3 Pcs)",
        shortDescription:
          "Smoky street-style chicken noodles paired with 3 crispy spiced chicken lollipops.",
        fullDescription:
          "Springy street-style chicken noodles seared in soy, garlic, crisp vegetables, and black pepper alongside 3 crispy red Chicken Lollipops.",
        price: 200,
        currency: "₹",
        image: noodlesLollipopImg,
        dietary: ["Combo", "Wok Special"],
        prepTime: "18 mins",
        servingNote: "Includes 3 Pc Chicken Lollipops",
      },
    ],
  },
  {
    id: "chicken-mains",
    pageNumber: 3,
    title: "Chettinad & Grill",
    subtitle: "500ml gravies with naan & grill combos",
    dishes: [
      {
        id: "chicken-chettinad",
        name: "Chicken Chettinad",
        shortDescription:
          "Rich & aromatic Karaikudi gravy with roasted coconut, star anise & kalpasi.",
        fullDescription:
          "A vibrant Chettinad signature simmered with freshly roasted coriander seeds, stone flower, black pepper, toasted coconut, and fragrant curry leaves.",
        price: 240,
        currency: "₹",
        image: chickenChettinadImg,
        dietary: ["Signature", "Spicy"],
        prepTime: "20 mins",
        servingNote: "Pairs wonderfully with flaky parotta",
      },
      {
        id: "chicken-chukka",
        name: "Chicken Chukka",
        shortDescription:
          "Traditional dry pan-roasted chicken with caramelized shallots & red chillies.",
        fullDescription:
          "Slow-reduced dry roast made with pearl onions, crushed ginger-garlic, whole dried chillies, and aromatic spice powder roasted until deeply caramelized.",
        price: 250,
        currency: "₹",
        image: chickenChukkaImg,
        dietary: ["Traditional", "Chef's Choice"],
        prepTime: "20 mins",
        servingNote: "Served on fresh green banana leaf",
      },
      {
        id: "grill-chicken",
        name: "Grill Chicken",
        shortDescription:
          "Smoky charcoal-grilled chicken brushed with spiced butter & herbs.",
        fullDescription:
          "Marinated overnight in warm South Indian spices, yoghurt, and garlic, then flame-grilled over live charcoal for a smoky crust and tender centre.",
        price: 290,
        currency: "₹",
        image: grillChickenImg,
        dietary: ["Charcoal Grill", "Gluten-Free"],
        prepTime: "24 mins",
        servingNote: "Served with mint chutney & pickled onions",
      },
      {
        id: "butter-chicken-gravy-500ml-mini-naan",
        name: "Butter Chicken Gravy (500ml) + Mini Naan",
        shortDescription:
          "Velvety spiced tomato-butter chicken gravy (500ml) served with 1 warm Mini Naan Roti.",
        fullDescription:
          "Char-grilled chicken pieces simmered in a luscious velvety tomato-cashew-butter gravy with kasuri methi (500ml tub), accompanied by 1 soft buttered Mini Naan.",
        price: 200,
        currency: "₹",
        image: butterChickenNaanImg,
        dietary: ["500ml Combo", "Creamy"],
        prepTime: "20 mins",
        servingNote: "Includes 500ml Gravy + 1 Mini Naan Roti",
      },
      {
        id: "kadai-chicken-gravy-500ml-mini-naan",
        name: "Kadai Chicken Gravy (500ml) + Mini Naan",
        shortDescription:
          "Aromatic roasted-coriander & pepper Kadai Chicken (500ml) with 1 warm Mini Naan Roti.",
        fullDescription:
          "Tender chicken cooked with freshly pounded coriander seeds, whole red chillies, bell peppers, and onions in thick kadai gravy (500ml), served with 1 Mini Naan.",
        price: 200,
        currency: "₹",
        image: kadaiChickenNaanImg,
        dietary: ["500ml Combo", "Spicy"],
        prepTime: "20 mins",
        servingNote: "Includes 500ml Gravy + 1 Mini Naan Roti",
      },
      {
        id: "chettinad-chicken-gravy-500ml-mini-naan",
        name: "Chettinad Chicken Gravy (500ml) + Mini Naan",
        shortDescription:
          "Stone-ground Karaikudi Chettinad gravy (500ml) paired with 1 warm Mini Naan Roti.",
        fullDescription:
          "Rich peppery Chettinad chicken curry slow-cooked with roasted spices, curry leaves, and coconut (500ml), paired with 1 soft blistered Mini Naan Roti.",
        price: 200,
        currency: "₹",
        image: chettinadGravyNaanImg,
        dietary: ["500ml Combo", "Signature"],
        prepTime: "20 mins",
        servingNote: "Includes 500ml Gravy + 1 Mini Naan Roti",
      },
      {
        id: "tandoori-half-egg-rice-noodles-500g",
        name: "Tandoori Half + Egg Rice / Noodles (500g)",
        shortDescription:
          "Half smoky Tandoori Chicken paired with 500g Egg Fried Rice or Egg Noodles.",
        fullDescription:
          "Half clay-oven Tandoori Chicken marinated in spiced curd and Kashmiri chilli, served alongside 500g of your choice of wok-tossed Egg Rice or Egg Noodles.",
        price: 300,
        currency: "₹",
        image: tandooriComboImg,
        dietary: ["Half Combo", "500g"],
        prepTime: "22 mins",
        servingNote: "Choose Egg Rice or Egg Noodles (500g)",
      },
      {
        id: "grill-half-egg-rice-noodles-500g",
        name: "Grill Half + Egg Rice / Noodles (500g)",
        shortDescription:
          "Half rotisserie Grill Chicken served with 500g Egg Fried Rice or Egg Noodles.",
        fullDescription:
          "Juicy herb-and-pepper roasted Half Grill Chicken basted with spiced butter, paired with 500g sizzling Egg Fried Rice or Egg Noodles.",
        price: 300,
        currency: "₹",
        image: grillComboImg,
        dietary: ["Half Combo", "500g"],
        prepTime: "22 mins",
        servingNote: "Choose Egg Rice or Egg Noodles (500g)",
      },
      {
        id: "bbq-half-egg-rice-noodles-500g",
        name: "BBQ Half + Egg Rice / Noodles (500g)",
        shortDescription:
          "Half charcoal-glazed BBQ Chicken served with 500g Egg Fried Rice or Egg Noodles.",
        fullDescription:
          "Half smoky charcoal-barbecued chicken brushed with pepper-garlic glaze, paired with 500g Egg Fried Rice or street-style Egg Noodles.",
        price: 300,
        currency: "₹",
        image: bbqComboImg,
        dietary: ["Half Combo", "500g"],
        prepTime: "22 mins",
        servingNote: "Choose Egg Rice or Egg Noodles (500g)",
      },
      {
        id: "tandoori-full-egg-rice-noodles-750g",
        name: "Tandoori Full + Egg Rice / Noodles (750g)",
        shortDescription:
          "Full Whole Tandoori Chicken feast with 750g Egg Fried Rice or Egg Noodles.",
        fullDescription:
          "Whole clay-oven roasted Tandoori Chicken carved to share, paired with a generous 750g portion of Egg Fried Rice or Egg Noodles.",
        price: 550,
        currency: "₹",
        image: tandooriComboImg,
        dietary: ["Full Feast", "750g"],
        prepTime: "26 mins",
        servingNote: "Choose Egg Rice or Egg Noodles (750g)",
      },
      {
        id: "grill-full-egg-rice-noodles-750g",
        name: "Grill Full + Egg Rice / Noodles (750g)",
        shortDescription:
          "Full Whole Grill Chicken feast with 750g Egg Fried Rice or Egg Noodles.",
        fullDescription:
          "Whole flame-grilled spice-basted Grill Chicken served hot with a generous 750g portion of Egg Fried Rice or Egg Noodles for family dining.",
        price: 550,
        currency: "₹",
        image: grillComboImg,
        dietary: ["Full Feast", "750g"],
        prepTime: "26 mins",
        servingNote: "Choose Egg Rice or Egg Noodles (750g)",
      },
      {
        id: "bbq-full-egg-rice-noodles-750g",
        name: "BBQ Full + Egg Rice / Noodles (750g)",
        shortDescription:
          "Full Whole BBQ Chicken feast with 750g Egg Fried Rice or Egg Noodles.",
        fullDescription:
          "Whole smoky glazed BBQ Chicken flame-charred to perfection and paired with 750g Egg Fried Rice or Egg Noodles.",
        price: 550,
        currency: "₹",
        image: bbqComboImg,
        dietary: ["Full Feast", "750g"],
        prepTime: "26 mins",
        servingNote: "Choose Egg Rice or Egg Noodles (750g)",
      },
    ],
  },
  {
    id: "mutton-specials",
    pageNumber: 4,
    title: "Mutton Specials",
    subtitle: "Slow-braised cuts, dry roasts & rich gravies",
    dishes: [
      {
        id: "mutton-chukka",
        name: "Mutton Chukka",
        shortDescription:
          "Dry-style tender mutton cubes roasted with bold spices & curry leaves.",
        fullDescription:
          "Madurai-style boneless mutton slow-cooked and pan-roasted in gingelly oil with small onions, fennel, crushed black pepper, and crisp curry leaves.",
        price: 280,
        currency: "₹",
        image: muttonChukkaImg,
        dietary: ["Signature", "Spicy"],
        prepTime: "25 mins",
        servingNote: "Served in matte black ceramic dish",
      },
      {
        id: "mutton-varuval",
        name: "Mutton Varuval",
        shortDescription:
          "Fiery pan-fried mutton tossed in dark red chilli masala & whole spices.",
        fullDescription:
          "Succulent bone-in mutton pieces coated in a deeply roasted Guntur chilli, garlic, and coriander masala, finished crisp on an iron tawa.",
        price: 290,
        currency: "₹",
        image: muttonVaruvalImg,
        dietary: ["Spicy", "Chef's Choice"],
        prepTime: "26 mins",
        servingNote: "Presented in hammered copper bowl",
      },
      {
        id: "mutton-sukka",
        name: "Mutton Sukka",
        shortDescription:
          "Aromatic dry mutton stir-fry finished with fresh grated coconut & pepper.",
        fullDescription:
          "Slow-simmered mutton sautéed dry in a cast-iron pan with caramelized shallots, cracked pepper, curry leaves, and delicate fresh coconut flakes.",
        price: 280,
        currency: "₹",
        image: muttonSukkaImg,
        dietary: ["Traditional"],
        prepTime: "24 mins",
        servingNote: "Served hot with fresh coconut garnish",
      },
      {
        id: "mutton-kulambu",
        name: "Mutton Kulambu",
        shortDescription:
          "Traditional South Indian mutton curry simmered in roasted spice gravy.",
        fullDescription:
          "Comforting homestyle Tamil Nadu mutton curry cooked slowly with pearl onions, tomatoes, roasted spices, and bone-in cuts for rich depth.",
        price: 270,
        currency: "₹",
        image: muttonKulambuImg,
        dietary: ["Traditional", "Gluten-Free"],
        prepTime: "25 mins",
        servingNote: "Ideal with steamed rice or idiyappam",
      },
    ],
  },
  {
    id: "seafood",
    pageNumber: 5,
    title: "Seafood",
    subtitle: "Fresh coastal catch, tawa fries & tangy masalas",
    dishes: [
      {
        id: "fish-fry",
        name: "Fish Fry",
        shortDescription:
          "Fresh coastal fish marinated in chilli-turmeric paste & pan-fried crisp.",
        fullDescription:
          "Thick coastal fish steak rubbed with freshly ground red chilli, turmeric, ginger-garlic, and lemon juice, pan-seared to a crisp golden crust.",
        price: 250,
        currency: "₹",
        image: fishFryImg,
        dietary: ["Coastal Classic", "Gluten-Free"],
        prepTime: "18 mins",
        servingNote: "Served on banana leaf with lime & onions",
      },
      {
        id: "fish-masala",
        name: "Fish Masala",
        shortDescription:
          "Spicy fish curry simmered with tamarind, shallots & southern spices.",
        fullDescription:
          "Meen kuzhambu style tangy-spicy fish masala prepared with aged tamarind, fenugreek tempering, small onions, tomatoes, and fresh curry leaves.",
        price: 270,
        currency: "₹",
        image: fishMasalaImg,
        dietary: ["Spicy", "Traditional"],
        prepTime: "20 mins",
        servingNote: "Rich coastal tamarind & tomato gravy",
      },
      {
        id: "prawn-masala",
        name: "Prawn Masala",
        shortDescription:
          "Succulent tiger prawns sautéed in thick spiced onion-tomato thokku.",
        fullDescription:
          "Fresh sea prawns slow-tossed in gingelly oil with finely minced shallots, ginger-garlic, roasted spices, and fragrant coriander on banana leaf.",
        price: 310,
        currency: "₹",
        image: prawnMasalaImg,
        dietary: ["Signature", "Spicy"],
        prepTime: "18 mins",
        servingNote: "Garnished with onion rings & curry leaves",
      },
      {
        id: "vanjaram-fish-fry",
        name: "Vanjaram Fish Fry",
        shortDescription:
          "Premium king seer fish tawa-seared with fiery red chilli & pepper rub.",
        fullDescription:
          "Prized centre-bone Vanjaram (kingfish) steak marinated in stone-ground Chettinad spice paste and shallow-fried in coconut oil for crisp edges and flaky meat.",
        price: 340,
        currency: "₹",
        image: vanjaramFishFryImg,
        dietary: ["Chef's Choice", "Gluten-Free"],
        prepTime: "20 mins",
        servingNote: "Signature tawa-seared seer fish steak",
      },
    ],
  },
  {
    id: "traditional-curries",
    pageNumber: 6,
    title: "Traditional Specials",
    subtitle: "Homestyle village curries & spiced egg roasts",
    dishes: [
      {
        id: "kozhi-kulambu",
        name: "Kozhi Kulambu",
        shortDescription:
          "Traditional Tamil Nadu chicken curry rich with freshly roasted spices.",
        fullDescription:
          "Soulful village-style chicken curry simmered with toasted coriander, fennel, cumin, shallots, and curry leaves in a rich, aromatic copper handi.",
        price: 240,
        currency: "₹",
        image: kozhiKulambuImg,
        dietary: ["Traditional", "Signature"],
        prepTime: "22 mins",
        servingNote: "Served steaming in hammered copper bowl",
      },
      {
        id: "egg-roast",
        name: "Egg Roast",
        shortDescription:
          "Spicy caramelized onion-tomato masala glazed over farm-fresh boiled eggs.",
        fullDescription:
          "Hard-boiled eggs scored and slow-roasted in a thick, deeply caramelized onion, tomato, crushed pepper, and fennel masala until rich and glossy.",
        price: 180,
        currency: "₹",
        image: eggRoastImg,
        dietary: ["Vegetarian-Egg", "Classic"],
        prepTime: "15 mins",
        servingNote: "Garnished with fresh coriander & curry leaves",
      },
    ],
  },
  {
    id: "country-and-parotta",
    pageNumber: 7,
    title: "Village & Parotta",
    subtitle: "Country chicken roasts & tawa-minced parotta",
    dishes: [
      {
        id: "nattu-kozhi-varuval",
        name: "Nattu Kozhi Varuval",
        shortDescription:
          "Free-range country chicken pan-roasted with shallots, pepper & gingelly oil.",
        fullDescription:
          "Authentic Tamil Nadu country chicken slow-braised and dry-roasted with wild mountain pepper, crushed garlic, turmeric, and aromatic curry leaves.",
        price: 290,
        currency: "₹",
        image: nattuKozhiVaruvalImg,
        dietary: ["Chef's Choice", "Traditional"],
        prepTime: "28 mins",
        servingNote: "Cooked in traditional sesame oil",
      },
      {
        id: "chicken-kothu-parotta",
        name: "Chicken Kothu Parotta",
        shortDescription:
          "Flaky Malabar parotta minced on hot iron tawa with egg, chicken & salna.",
        fullDescription:
          "Madurai street-craft elevated: crisp flaky parotta rhythmically chopped on a sizzling griddle with scrambled egg, spiced chicken, shallots, and savoury salna.",
        price: 220,
        currency: "₹",
        image: chickenKothuParottaImg,
        dietary: ["Signature", "Street Classic"],
        prepTime: "18 mins",
        servingNote: "Served hot with chicken salna & raita",
      },
      {
        id: "parotta-5-egg-thokku",
        name: "Parotta (5 Pcs) + Egg Thokku",
        shortDescription:
          "5 flaky layered Madurai parottas served with rich caramelized Egg Thokku.",
        fullDescription:
          "Five freshly griddled flaky layered parottas paired with slow-simmered Madurai onion-tomato Egg Thokku masala and boiled eggs.",
        price: 100,
        currency: "₹",
        image: parottaEggThokkuImg,
        dietary: ["5 Parottas", "Value Combo"],
        prepTime: "15 mins",
        servingNote: "Includes 5 Parottas + Egg Thokku",
      },
      {
        id: "parotta-10-chicken-wings-thokku",
        name: "Parotta (10 Pcs) + Chicken Wings Thokku",
        shortDescription:
          "Family pack of 10 flaky Madurai parottas paired with peppery Chicken Wings Thokku.",
        fullDescription:
          "Ten hand-tossed flaky Madurai parottas served alongside spicy, slow-roasted Chicken Wings Thokku cooked with small onions, crushed pepper, and curry leaves.",
        price: 200,
        currency: "₹",
        image: parottaWingsThokkuImg,
        dietary: ["10 Parottas", "Family Combo"],
        prepTime: "20 mins",
        servingNote: "Includes 10 Parottas + Chicken Wings Thokku",
      },
    ],
  },
];
