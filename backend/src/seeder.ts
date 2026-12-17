import mongoose from "mongoose";
import dotenv from "dotenv";
import dns from "node:dns";
import bcrypt from "bcryptjs";
import { Product } from "./models/Product";
import { Category } from "./models/Category";
import { User } from "./models/User";
import { Banner } from "./models/Banner";
import { Announcement } from "./models/Announcement";
import { Review } from "./models/Review";

dotenv.config();
dns.setServers(["1.1.1.1", "8.8.8.8"]);

const MONGO_URI = process.env.MONGO_URI as string;
if (!MONGO_URI) { console.error("MONGO_URI not defined"); process.exit(1); }

const p = (n: number) => mongoose.Types.Decimal128.fromString(n.toString());

const categoriesData = [
  { name: "Mobiles",     slug: "mobiles",     description: "Smartphones & accessories", image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop" },
  { name: "Electronics", slug: "electronics", description: "Laptops, audio & gadgets",  image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?q=80&w=800&auto=format&fit=crop" },
  { name: "Fashion",     slug: "fashion",     description: "Clothing, shoes & accessories", image: "https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=800&auto=format&fit=crop" },
  { name: "Home",        slug: "home",        description: "Furniture, decor & kitchen", image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=800&auto=format&fit=crop" },
  { name: "Beauty",      slug: "beauty",      description: "Skincare, makeup & haircare", image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=800&auto=format&fit=crop" },
  { name: "Grocery",     slug: "grocery",     description: "Food, beverages & essentials", image: "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=800&auto=format&fit=crop" },
  { name: "Appliances",  slug: "appliances",  description: "Home & kitchen appliances", image: "https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?q=80&w=800&auto=format&fit=crop" },
  { name: "Sports",      slug: "sports",      description: "Sports, fitness & outdoors", image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=800&auto=format&fit=crop" },
];

const bannersData = [
  { tag: "Flash Sale — Ends Tonight", title: "The Big\nImpulse Sale", subtitle: "Up to 80% off on Electronics, Fashion & more. Limited time only.", cta: "Shop the Sale", ctaLink: "/products", image: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=2070&auto=format&fit=crop", accent: "#7c3aed", badge: "80% OFF", countdown: true, isActive: true, order: 1 },
  { tag: "New Arrivals", title: "Flagship\nPhones Are Here", subtitle: "iPhone 15 Pro, Galaxy S24 Ultra & more. Exchange your old phone today.", cta: "Explore Mobiles", ctaLink: "/products?category=Mobiles", image: "https://images.unsplash.com/photo-1555529733-0e670560f7e1?q=80&w=2070&auto=format&fit=crop", accent: "#0ea5e9", badge: "NEW", countdown: false, isActive: true, order: 2 },
  { tag: "Season Collection", title: "Fashion\nRefreshed", subtitle: "New season arrivals from top brands. Style that speaks for itself.", cta: "View Collection", ctaLink: "/products?category=Fashion", image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2070&auto=format&fit=crop", accent: "#f43f5e", badge: "TRENDING", countdown: false, isActive: true, order: 3 },
];

const announcementsData = [
  { text: "Flash Sale — Up to 80% OFF today only", icon: "Zap", isActive: true, order: 1 },
  { text: "Extra 10% off on HDFC & ICICI Bank Cards", icon: "CreditCard", isActive: true, order: 2 },
  { text: "Free delivery on orders above ₹499", icon: "Truck", isActive: true, order: 3 },
  { text: "Use code IMPULSE10 for ₹100 off your first order", icon: "Tag", isActive: true, order: 4 },
];

const getMobiles = (cm: Record<string, mongoose.Types.ObjectId>) => [
  {
    name: "Apple iPhone 15 Pro Max",
    slug: "apple-iphone-15-pro-max",
    description: "iPhone 15 Pro Max with A17 Pro chip, titanium design, 48MP main camera, Action Button and USB-C connectivity.",
    price: p(134900), discountedPrice: p(124900), stock: 45,
    category: cm["mobiles"],
    images: ["https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-7inch-naturaltitanium?wid=800&hei=800&fmt=jpeg&qlt=90", "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-7inch-blacktitanium?wid=800&hei=800&fmt=jpeg&qlt=90"],
    averageRating: 4.8, totalReviews: 2341,
    features: ["A17 Pro Chip", "48MP Camera System", "Titanium Frame", "USB-C", "Action Button", "ProMotion 120Hz"],
    tags: ["apple", "iphone", "smartphone", "5g", "premium"],
    variants: [
      { size: "256GB", color: "Natural Titanium", sku: "IPH15PM-256-NAT", additionalPrice: p(0), stock: 20 },
      { size: "512GB", color: "Black Titanium", sku: "IPH15PM-512-BLK", additionalPrice: p(10000), stock: 15 },
      { size: "1TB", color: "White Titanium", sku: "IPH15PM-1TB-WHT", additionalPrice: p(20000), stock: 10 },
    ],
    isActive: true,
  },
  {
    name: "Samsung Galaxy S24 Ultra",
    slug: "samsung-galaxy-s24-ultra",
    description: "Galaxy S24 Ultra with Snapdragon 8 Gen 3, 200MP quad camera, built-in S Pen and 5000mAh battery.",
    price: p(129999), discountedPrice: p(114999), stock: 38,
    category: cm["mobiles"],
    images: ["https://images.samsung.com/is/image/samsung/p6pim/in/2401/gallery/in-galaxy-s24-ultra-s928-sm-s928bzkgins-thumb-539573052?$650_519_PNG$", "https://images.samsung.com/is/image/samsung/p6pim/in/2401/gallery/in-galaxy-s24-ultra-s928-sm-s928bztgins-thumb-539573050?$650_519_PNG$"],
    averageRating: 4.7, totalReviews: 1876,
    features: ["200MP Camera", "S Pen Included", "Snapdragon 8 Gen 3", "5000mAh Battery", "Titanium Frame", "AI Features"],
    tags: ["samsung", "galaxy", "android", "5g", "s-pen"],
    variants: [
      { size: "256GB", color: "Titanium Black", sku: "SGS24U-256-BLK", additionalPrice: p(0), stock: 18 },
      { size: "512GB", color: "Titanium Gray", sku: "SGS24U-512-GRY", additionalPrice: p(8000), stock: 20 },
    ],
    isActive: true,
  },
  {
    name: "OnePlus 12 5G",
    slug: "oneplus-12-5g",
    description: "OnePlus 12 with Snapdragon 8 Gen 3, Hasselblad triple camera, 100W SUPERVOOC charging and 5400mAh battery.",
    price: p(64999), discountedPrice: p(59999), stock: 60,
    category: cm["mobiles"],
    images: ["https://image01.oneplus.net/ebp/202401/10/1-m00-52-1e-rb8bwwwfxuqafsqtaagkqxqkxhq4490.png", "https://image01.oneplus.net/ebp/202401/10/1-m00-52-1e-rb8bwwwfxuqafsqtaagkqxqkxhq4490.png"],
    averageRating: 4.6, totalReviews: 987,
    features: ["Hasselblad Camera", "100W SUPERVOOC", "Snapdragon 8 Gen 3", "5400mAh Battery", "120Hz LTPO AMOLED"],
    tags: ["oneplus", "android", "5g", "fast-charging"],
    variants: [
      { size: "256GB", color: "Flowy Emerald", sku: "OP12-256-GRN", additionalPrice: p(0), stock: 30 },
      { size: "512GB", color: "Silky Black", sku: "OP12-512-BLK", additionalPrice: p(5000), stock: 30 },
    ],
    isActive: true,
  },
  {
    name: "Google Pixel 8 Pro",
    slug: "google-pixel-8-pro",
    description: "Pixel 8 Pro with Google Tensor G3, 50MP triple camera, 7 years of OS updates and temperature sensor.",
    price: p(106999), discountedPrice: p(94999), stock: 25,
    category: cm["mobiles"],
    images: ["https://lh3.googleusercontent.com/nu9HMIFpMFJJFqgyGDqB_RFMhGBMFMDEBMFMDEBMFMDE=w800", "https://images.unsplash.com/photo-1598327105666-5b89351aff97?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.5, totalReviews: 654,
    features: ["Tensor G3 Chip", "50MP Triple Camera", "7 Years Updates", "Temperature Sensor", "Magic Eraser"],
    tags: ["google", "pixel", "android", "ai"],
    variants: [
      { size: "128GB", color: "Obsidian", sku: "GP8P-128-BLK", additionalPrice: p(0), stock: 12 },
      { size: "256GB", color: "Bay", sku: "GP8P-256-BAY", additionalPrice: p(5000), stock: 13 },
    ],
    isActive: true,
  },
  {
    name: "Redmi Note 13 Pro+",
    slug: "redmi-note-13-pro-plus",
    description: "Redmi Note 13 Pro+ with 200MP OIS camera, 120W HyperCharge, Dimensity 7200 Ultra and curved AMOLED display.",
    price: p(31999), discountedPrice: p(27999), stock: 90,
    category: cm["mobiles"],
    images: ["https://i01.appmifile.com/v1/MI_18455B3E4DA706226CF7535A58E875F0/pms_1694601468.08617498.png", "https://i01.appmifile.com/v1/MI_18455B3E4DA706226CF7535A58E875F0/pms_1694601468.08617498.png"],
    averageRating: 4.4, totalReviews: 3210,
    features: ["200MP OIS Camera", "120W HyperCharge", "Dimensity 7200 Ultra", "5000mAh Battery", "Curved AMOLED"],
    tags: ["redmi", "xiaomi", "android", "5g", "budget-flagship"],
    variants: [
      { size: "256GB", color: "Midnight Black", sku: "RN13PP-256-BLK", additionalPrice: p(0), stock: 45 },
      { size: "256GB", color: "Aurora Purple", sku: "RN13PP-256-PUR", additionalPrice: p(0), stock: 45 },
    ],
    isActive: true,
  },
  {
    name: "realme GT 5 Pro",
    slug: "realme-gt-5-pro",
    description: "realme GT 5 Pro with Snapdragon 8 Gen 3, 50MP Sony IMX890 camera, 100W fast charging and 144Hz display.",
    price: p(53999), discountedPrice: p(49999), stock: 50,
    category: cm["mobiles"],
    images: ["https://image.realme.com/uploads/2023/12/realme-gt5pro-kv-pc.jpg", "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.4, totalReviews: 521,
    features: ["Snapdragon 8 Gen 3", "50MP Sony IMX890", "100W Fast Charging", "144Hz AMOLED", "5400mAh Battery"],
    tags: ["realme", "android", "5g", "gaming"],
    variants: [
      { size: "256GB", color: "Navigator Beige", sku: "RGT5P-256-BEI", additionalPrice: p(0), stock: 25 },
      { size: "512GB", color: "Fluid Silver", sku: "RGT5P-512-SLV", additionalPrice: p(4000), stock: 25 },
    ],
    isActive: true,
  },
];

const getElectronics = (cm: Record<string, mongoose.Types.ObjectId>) => [
  {
    name: "Apple MacBook Pro 14 M3 Pro",
    slug: "apple-macbook-pro-14-m3-pro",
    description: "MacBook Pro 14-inch with M3 Pro chip, Liquid Retina XDR display, 18-hour battery and MagSafe charging.",
    price: p(198900), discountedPrice: p(189900), stock: 20,
    category: cm["electronics"],
    images: ["https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/mbp14-spaceblack-select-202310?wid=800&hei=800&fmt=jpeg&qlt=90", "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/mbp14-silver-select-202310?wid=800&hei=800&fmt=jpeg&qlt=90"],
    averageRating: 4.9, totalReviews: 1203,
    features: ["M3 Pro Chip", "Liquid Retina XDR", "18hr Battery", "MagSafe 3", "1080p FaceTime Camera", "HDMI 2.1"],
    tags: ["apple", "laptop", "macbook", "m3", "premium"],
    variants: [
      { size: "18GB/512GB", color: "Space Black", sku: "MBP14-M3P-18-512-BLK", additionalPrice: p(0), stock: 10 },
      { size: "36GB/1TB", color: "Silver", sku: "MBP14-M3P-36-1TB-SLV", additionalPrice: p(40000), stock: 10 },
    ],
    isActive: true,
  },
  {
    name: "Sony WH-1000XM5 Headphones",
    slug: "sony-wh-1000xm5",
    description: "Industry-leading noise cancelling wireless headphones with 30hr battery, multipoint connection and LDAC support.",
    price: p(29990), discountedPrice: p(24990), stock: 80,
    category: cm["electronics"],
    images: ["https://www.sony.co.in/image/5d02da5df552836db894cead8a68f764?fmt=pjpeg&wid=800&bgcolor=FFFFFF", "https://www.sony.co.in/image/0e7f2b2b2b2b2b2b2b2b2b2b2b2b2b2b?fmt=pjpeg&wid=800&bgcolor=FFFFFF"],
    averageRating: 4.7, totalReviews: 3421,
    features: ["Industry-Leading ANC", "30hr Battery", "Multipoint Connection", "Speak-to-Chat", "LDAC Hi-Res Audio"],
    tags: ["sony", "headphones", "anc", "wireless", "audio"],
    variants: [
      { color: "Black", size: "One Size", sku: "SWHXM5-BLK", additionalPrice: p(0), stock: 40 },
      { color: "Silver", size: "One Size", sku: "SWHXM5-SLV", additionalPrice: p(0), stock: 40 },
    ],
    isActive: true,
  },
  {
    name: "LG C3 55 inch OLED 4K TV",
    slug: "lg-c3-55-oled-4k-tv",
    description: "LG C3 OLED evo TV with α9 AI Processor Gen6, Dolby Vision IQ, 4K 120Hz and webOS 23 smart platform.",
    price: p(139990), discountedPrice: p(109990), stock: 15,
    category: cm["electronics"],
    images: ["https://www.lg.com/in/images/tvs/md07552165/gallery/medium01.jpg", "https://www.lg.com/in/images/tvs/md07552165/gallery/medium02.jpg"],
    averageRating: 4.8, totalReviews: 567,
    features: ["OLED evo Panel", "α9 AI Processor Gen6", "Dolby Vision IQ", "4K 120Hz", "webOS 23", "4x HDMI 2.1"],
    tags: ["lg", "tv", "oled", "4k", "smart-tv"],
    variants: [
      { size: "55 inch", color: "Black", sku: "LGC3-55-BLK", additionalPrice: p(0), stock: 8 },
      { size: "65 inch", color: "Black", sku: "LGC3-65-BLK", additionalPrice: p(40000), stock: 7 },
    ],
    isActive: true,
  },
  {
    name: "boAt Airdopes 141 TWS Earbuds",
    slug: "boat-airdopes-141",
    description: "boAt Airdopes 141 TWS earbuds with 42hr total playtime, ENx noise cancellation, BEAST mode and IPX4 rating.",
    price: p(1499), discountedPrice: p(899), stock: 300,
    category: cm["electronics"],
    images: ["https://www.boat-lifestyle.com/cdn/shop/files/Airdopes141_Black_1.jpg?v=1697619983&width=800", "https://www.boat-lifestyle.com/cdn/shop/files/Airdopes141_Blue_1.jpg?v=1697619983&width=800"],
    averageRating: 4.2, totalReviews: 8765,
    features: ["42hr Total Playtime", "ENx Noise Cancellation", "BEAST Mode", "IPX4 Water Resistant", "Type-C Charging"],
    tags: ["boat", "earbuds", "tws", "budget", "wireless"],
    variants: [
      { color: "Active Black", size: "One Size", sku: "BAIR141-BLK", additionalPrice: p(0), stock: 150 },
      { color: "Bold Blue", size: "One Size", sku: "BAIR141-BLU", additionalPrice: p(0), stock: 150 },
    ],
    isActive: true,
  },
  {
    name: "Canon EOS R50 Mirrorless Camera",
    slug: "canon-eos-r50",
    description: "Canon EOS R50 with 24.2MP APS-C sensor, 4K video, Dual Pixel CMOS AF II and compact lightweight body.",
    price: p(74995), discountedPrice: p(67995), stock: 18,
    category: cm["electronics"],
    images: ["https://in.canon/media/image/2023/03/28/b3e3e3e3e3e3e3e3e3e3e3e3e3e3e3e3_EOS-R50-Black-Front.png", "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.6, totalReviews: 432,
    features: ["24.2MP APS-C Sensor", "4K 30fps Video", "Dual Pixel CMOS AF II", "Wi-Fi & Bluetooth", "Compact Body"],
    tags: ["canon", "camera", "mirrorless", "photography"],
    variants: [
      { color: "Black", size: "Body Only", sku: "CEOSR50-BLK-BO", additionalPrice: p(0), stock: 10 },
      { color: "Black", size: "18-45mm Kit", sku: "CEOSR50-BLK-KIT", additionalPrice: p(15000), stock: 8 },
    ],
    isActive: true,
  },
  {
    name: "Dell XPS 15 OLED Laptop",
    slug: "dell-xps-15-oled",
    description: "Dell XPS 15 with Intel Core i7-13700H, 3.5K OLED touch display, 32GB RAM, 1TB SSD and RTX 4060.",
    price: p(189990), discountedPrice: p(174990), stock: 12,
    category: cm["electronics"],
    images: ["https://i.dell.com/is/image/DellContent/content/dam/ss2/product-images/dell-client-products/notebooks/xps-notebooks/xps-15-9530/media-gallery/black/notebook-xps-15-9530-black-gallery-1.psd?fmt=pjpeg&wid=800", "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.7, totalReviews: 389,
    features: ["Intel Core i7-13700H", "3.5K OLED Touch", "32GB DDR5 RAM", "1TB NVMe SSD", "RTX 4060 8GB"],
    tags: ["dell", "laptop", "xps", "oled", "gaming"],
    variants: [
      { size: "32GB/1TB", color: "Platinum Silver", sku: "DXPS15-32-1TB-SLV", additionalPrice: p(0), stock: 12 },
    ],
    isActive: true,
  },
];

const getFashion = (cm: Record<string, mongoose.Types.ObjectId>) => [
  {
    name: "Levi's 511 Slim Fit Jeans",
    slug: "levis-511-slim-fit-jeans",
    description: "Levi's 511 slim fit jeans in stretch denim for all-day comfort. Classic 5-pocket styling.",
    price: p(3999), discountedPrice: p(2799), stock: 120,
    category: cm["fashion"],
    images: ["https://lsco.scene7.com/is/image/lsco/045111484-front-pdp?fmt=jpeg&qlt=70&resMode=bisharp&fit=crop,0&op_usm=0.6,0.6,8&wid=800&hei=800", "https://lsco.scene7.com/is/image/lsco/045111484-back-pdp?fmt=jpeg&qlt=70&resMode=bisharp&fit=crop,0&op_usm=0.6,0.6,8&wid=800&hei=800"],
    averageRating: 4.4, totalReviews: 2109,
    features: ["Slim Fit", "Stretch Denim", "5-Pocket Style", "Machine Washable", "Mid Rise"],
    tags: ["levis", "jeans", "denim", "men", "casual"],
    variants: [
      { size: "30x32", color: "Dark Blue", sku: "LV511-30-DBL", additionalPrice: p(0), stock: 30 },
      { size: "32x32", color: "Dark Blue", sku: "LV511-32-DBL", additionalPrice: p(0), stock: 30 },
      { size: "34x32", color: "Black", sku: "LV511-34-BLK", additionalPrice: p(0), stock: 30 },
      { size: "36x32", color: "Black", sku: "LV511-36-BLK", additionalPrice: p(0), stock: 30 },
    ],
    isActive: true,
  },
  {
    name: "Nike Air Max 270",
    slug: "nike-air-max-270",
    description: "Nike Air Max 270 with the largest Air unit in heel for all-day comfort. Mesh upper for breathability.",
    price: p(12995), discountedPrice: p(9995), stock: 75,
    category: cm["fashion"],
    images: ["https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/skwgyqrbfzhu6uyeh0gg/air-max-270-shoes-2V5C4p.png", "https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/awjogtnt5izv2skh4lmw/air-max-270-shoes-2V5C4p.png"],
    averageRating: 4.6, totalReviews: 3456,
    features: ["270° Air Unit", "Mesh Upper", "Foam Midsole", "Rubber Outsole", "Lightweight"],
    tags: ["nike", "shoes", "sneakers", "airmax", "running"],
    variants: [
      { size: "UK 7", color: "Black/White", sku: "NAM270-7-BW", additionalPrice: p(0), stock: 15 },
      { size: "UK 8", color: "Black/White", sku: "NAM270-8-BW", additionalPrice: p(0), stock: 20 },
      { size: "UK 9", color: "White/Red", sku: "NAM270-9-WR", additionalPrice: p(0), stock: 20 },
      { size: "UK 10", color: "White/Red", sku: "NAM270-10-WR", additionalPrice: p(0), stock: 20 },
    ],
    isActive: true,
  },
  {
    name: "Allen Solly Slim Fit Formal Shirt",
    slug: "allen-solly-slim-fit-formal-shirt",
    description: "Allen Solly slim fit formal shirt in premium cotton blend. Wrinkle resistant with full sleeves.",
    price: p(1799), discountedPrice: p(1199), stock: 150,
    category: cm["fashion"],
    images: ["https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.3, totalReviews: 876,
    features: ["Slim Fit", "Cotton Blend", "Wrinkle Resistant", "Full Sleeves", "Spread Collar"],
    tags: ["allensolly", "shirt", "formal", "men", "office"],
    variants: [
      { size: "S", color: "White", sku: "AS-SHIRT-S-WHT", additionalPrice: p(0), stock: 40 },
      { size: "M", color: "White", sku: "AS-SHIRT-M-WHT", additionalPrice: p(0), stock: 40 },
      { size: "L", color: "Light Blue", sku: "AS-SHIRT-L-BLU", additionalPrice: p(0), stock: 40 },
      { size: "XL", color: "Light Blue", sku: "AS-SHIRT-XL-BLU", additionalPrice: p(0), stock: 30 },
    ],
    isActive: true,
  },
  {
    name: "Nobero Oversized Hoodie",
    slug: "nobero-oversized-hoodie",
    description: "Premium 100% cotton oversized hoodie with kangaroo pocket, ribbed cuffs and dropped shoulders.",
    price: p(1999), discountedPrice: p(1499), stock: 100,
    category: cm["fashion"],
    images: ["https://nobero.com/cdn/shop/files/Go_through_front.jpg?v=1697619983&width=800", "https://nobero.com/cdn/shop/files/Go_through_back.jpg?v=1697619983&width=800"],
    averageRating: 4.5, totalReviews: 1234,
    features: ["100% Cotton", "Oversized Fit", "Kangaroo Pocket", "Ribbed Cuffs", "Dropped Shoulders"],
    tags: ["nobero", "hoodie", "oversized", "unisex", "casual"],
    variants: [
      { size: "S", color: "Black", sku: "NOB-HOOD-S-BLK", additionalPrice: p(0), stock: 25 },
      { size: "M", color: "Black", sku: "NOB-HOOD-M-BLK", additionalPrice: p(0), stock: 25 },
      { size: "L", color: "Ash Grey", sku: "NOB-HOOD-L-GRY", additionalPrice: p(0), stock: 25 },
      { size: "XL", color: "Ash Grey", sku: "NOB-HOOD-XL-GRY", additionalPrice: p(0), stock: 25 },
    ],
    isActive: true,
  },
  {
    name: "H&M Women's Floral Midi Dress",
    slug: "hm-womens-floral-midi-dress",
    description: "H&M floral print midi dress in woven fabric with V-neck, puff sleeves and a-line silhouette.",
    price: p(2499), discountedPrice: p(1799), stock: 80,
    category: cm["fashion"],
    images: ["https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.4, totalReviews: 678,
    features: ["Woven Fabric", "V-Neck", "Puff Sleeves", "A-Line Silhouette", "Midi Length"],
    tags: ["hm", "dress", "women", "floral", "casual"],
    variants: [
      { size: "XS", color: "Floral Print", sku: "HM-DRESS-XS-FLR", additionalPrice: p(0), stock: 20 },
      { size: "S", color: "Floral Print", sku: "HM-DRESS-S-FLR", additionalPrice: p(0), stock: 20 },
      { size: "M", color: "Floral Print", sku: "HM-DRESS-M-FLR", additionalPrice: p(0), stock: 20 },
      { size: "L", color: "Floral Print", sku: "HM-DRESS-L-FLR", additionalPrice: p(0), stock: 20 },
    ],
    isActive: true,
  },
  {
    name: "Fastrack Analog Chronograph Watch",
    slug: "fastrack-analog-chronograph-watch",
    description: "Fastrack men's analog chronograph watch with stainless steel case, mineral glass and 50m water resistance.",
    price: p(3995), discountedPrice: p(2995), stock: 60,
    category: cm["fashion"],
    images: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.3, totalReviews: 1543,
    features: ["Chronograph", "Stainless Steel Case", "Mineral Glass", "50m Water Resistant", "Quartz Movement"],
    tags: ["fastrack", "watch", "men", "chronograph", "accessories"],
    variants: [
      { color: "Black Dial", size: "44mm", sku: "FT-CHRON-44-BLK", additionalPrice: p(0), stock: 30 },
      { color: "Blue Dial", size: "44mm", sku: "FT-CHRON-44-BLU", additionalPrice: p(0), stock: 30 },
    ],
    isActive: true,
  },
];

const getHome = (cm: Record<string, mongoose.Types.ObjectId>) => [
  {
    name: "Wakefit Orthopaedic Memory Foam Mattress",
    slug: "wakefit-orthopaedic-memory-foam-mattress",
    description: "Wakefit 6-inch orthopaedic memory foam mattress with 100-night trial and 10-year warranty.",
    price: p(12999), discountedPrice: p(9999), stock: 30,
    category: cm["home"],
    images: ["https://images.unsplash.com/photo-1631049307264-da0ec9d70304?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.5, totalReviews: 4532,
    features: ["Memory Foam", "Orthopaedic Support", "100-Night Trial", "10 Year Warranty", "Medium Firm"],
    tags: ["wakefit", "mattress", "sleep", "foam", "bedroom"],
    variants: [
      { size: "Single 72x36", color: "White", sku: "WF-MAT-SGL", additionalPrice: p(0), stock: 10 },
      { size: "Double 72x48", color: "White", sku: "WF-MAT-DBL", additionalPrice: p(3000), stock: 10 },
      { size: "Queen 72x60", color: "White", sku: "WF-MAT-QN", additionalPrice: p(5000), stock: 10 },
    ],
    isActive: true,
  },
  {
    name: "IKEA KALLAX 4x4 Shelf Unit",
    slug: "ikea-kallax-4x4-shelf-unit",
    description: "IKEA KALLAX 4x4 shelf unit with 16 compartments. Versatile storage for home and office.",
    price: p(14999), discountedPrice: p(12999), stock: 25,
    category: cm["home"],
    images: ["https://www.ikea.com/in/en/images/products/kallax-shelf-unit-white__0644757_pe702938_s5.jpg?f=xl", "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.6, totalReviews: 987,
    features: ["16 Compartments", "Versatile Storage", "Easy Assembly", "Durable Board", "Wall Mountable"],
    tags: ["ikea", "shelf", "storage", "furniture", "home-office"],
    variants: [
      { size: "4x4", color: "White", sku: "IKEA-KLX-4X4-WHT", additionalPrice: p(0), stock: 12 },
      { size: "4x4", color: "Black-Brown", sku: "IKEA-KLX-4X4-BB", additionalPrice: p(0), stock: 13 },
    ],
    isActive: true,
  },
  {
    name: "Philips Hue White & Color Ambiance Bulb",
    slug: "philips-hue-white-color-ambiance-bulb",
    description: "Philips Hue smart LED bulb with 16 million colors, voice control and app-based scheduling.",
    price: p(2999), discountedPrice: p(2499), stock: 150,
    category: cm["home"],
    images: ["https://images.unsplash.com/photo-1507473885765-e6ed057f782c?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.5, totalReviews: 2134,
    features: ["16 Million Colors", "Voice Control", "App Scheduling", "E27 Base", "800 Lumens"],
    tags: ["philips", "hue", "smart-home", "lighting", "led"],
    variants: [
      { color: "White & Color", size: "9W E27", sku: "PHH-WCA-E27", additionalPrice: p(0), stock: 75 },
      { color: "White & Color", size: "9W B22", sku: "PHH-WCA-B22", additionalPrice: p(0), stock: 75 },
    ],
    isActive: true,
  },
  {
    name: "Prestige Svachh Pressure Cooker 5L",
    slug: "prestige-svachh-pressure-cooker-5l",
    description: "Prestige Svachh 5L aluminium pressure cooker with deep lid spillage control and gasket release system.",
    price: p(1895), discountedPrice: p(1499), stock: 200,
    category: cm["home"],
    images: ["https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.4, totalReviews: 6789,
    features: ["Deep Lid Spillage Control", "Gasket Release System", "Aluminium Body", "5L Capacity", "ISI Marked"],
    tags: ["prestige", "pressure-cooker", "kitchen", "cookware"],
    variants: [
      { size: "3L", color: "Silver", sku: "PRE-PC-3L", additionalPrice: p(-400), stock: 70 },
      { size: "5L", color: "Silver", sku: "PRE-PC-5L", additionalPrice: p(0), stock: 70 },
      { size: "7.5L", color: "Silver", sku: "PRE-PC-7L", additionalPrice: p(500), stock: 60 },
    ],
    isActive: true,
  },
  {
    name: "Godrej Interio Slimline 3-Door Wardrobe",
    slug: "godrej-interio-slimline-3-door-wardrobe",
    description: "Godrej Interio Slimline 3-door wardrobe with mirror, adjustable shelves and smooth sliding doors.",
    price: p(24990), discountedPrice: p(21990), stock: 15,
    category: cm["home"],
    images: ["https://images.unsplash.com/photo-1558997519-83ea9252edf8?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.3, totalReviews: 543,
    features: ["3 Sliding Doors", "Full-Length Mirror", "Adjustable Shelves", "Hanging Rod", "5 Year Warranty"],
    tags: ["godrej", "wardrobe", "furniture", "bedroom", "storage"],
    variants: [
      { color: "Walnut Finish", size: "3 Door", sku: "GI-WRD-3D-WAL", additionalPrice: p(0), stock: 8 },
      { color: "White Finish", size: "3 Door", sku: "GI-WRD-3D-WHT", additionalPrice: p(0), stock: 7 },
    ],
    isActive: true,
  },
  {
    name: "Milton Thermosteel Flip Lid Flask 1L",
    slug: "milton-thermosteel-flip-lid-flask-1l",
    description: "Milton Thermosteel Flip Lid Flask 1L keeps beverages hot for 24hrs and cold for 48hrs. 100% leak proof.",
    price: p(999), discountedPrice: p(749), stock: 400,
    category: cm["home"],
    images: ["https://images.unsplash.com/photo-1602143407151-7111542de6e8?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.5, totalReviews: 9876,
    features: ["Hot 24hrs / Cold 48hrs", "100% Leak Proof", "Food Grade Steel", "Flip Lid", "1L Capacity"],
    tags: ["milton", "flask", "thermos", "kitchen", "travel"],
    variants: [
      { size: "500ml", color: "Silver", sku: "MLT-FLASK-500-SLV", additionalPrice: p(-250), stock: 150 },
      { size: "1L", color: "Silver", sku: "MLT-FLASK-1L-SLV", additionalPrice: p(0), stock: 150 },
      { size: "1L", color: "Black", sku: "MLT-FLASK-1L-BLK", additionalPrice: p(0), stock: 100 },
    ],
    isActive: true,
  },
];

const getBeauty = (cm: Record<string, mongoose.Types.ObjectId>) => [
  {
    name: "Lakme Absolute Matte Revolution Lipstick",
    slug: "lakme-absolute-matte-revolution-lipstick",
    description: "Lakme Absolute Matte Revolution lip color with 12hr stay, intense pigment and moisturising formula.",
    price: p(750), discountedPrice: p(599), stock: 200,
    category: cm["beauty"],
    images: ["https://images.unsplash.com/photo-1586495777744-4e6232bf2f9a?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.3, totalReviews: 5678,
    features: ["12hr Stay", "Matte Finish", "Intense Pigment", "Moisturising Formula", "3.5g"],
    tags: ["lakme", "lipstick", "matte", "makeup", "lips"],
    variants: [
      { color: "Red Rebel", size: "3.5g", sku: "LK-LIP-RED", additionalPrice: p(0), stock: 70 },
      { color: "Nude Twist", size: "3.5g", sku: "LK-LIP-NUDE", additionalPrice: p(0), stock: 70 },
      { color: "Berry Blast", size: "3.5g", sku: "LK-LIP-BERRY", additionalPrice: p(0), stock: 60 },
    ],
    isActive: true,
  },
  {
    name: "Dyson Supersonic Hair Dryer",
    slug: "dyson-supersonic-hair-dryer",
    description: "Dyson Supersonic hair dryer with intelligent heat control, fast drying and magnetic attachments.",
    price: p(37900), discountedPrice: p(32900), stock: 20,
    category: cm["beauty"],
    images: ["https://images.unsplash.com/photo-1522338242992-e1a54906a8da?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.8, totalReviews: 1234,
    features: ["Intelligent Heat Control", "Fast Drying", "Magnetic Attachments", "Lightweight", "3 Speed Settings"],
    tags: ["dyson", "hairdryer", "beauty", "premium", "hair"],
    variants: [
      { color: "Fuchsia/Iron", size: "One Size", sku: "DYS-SD-FUCH", additionalPrice: p(0), stock: 10 },
      { color: "Black/Nickel", size: "One Size", sku: "DYS-SD-BLK", additionalPrice: p(0), stock: 10 },
    ],
    isActive: true,
  },
  {
    name: "Minimalist 10% Niacinamide Face Serum",
    slug: "minimalist-10-niacinamide-face-serum",
    description: "Minimalist 10% Niacinamide + 1% Zinc serum for pore minimizing, oil control and skin brightening.",
    price: p(699), discountedPrice: p(559), stock: 500,
    category: cm["beauty"],
    images: ["https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1556228578-8c89e6adf883?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.6, totalReviews: 12345,
    features: ["10% Niacinamide", "1% Zinc", "Pore Minimizing", "Oil Control", "Brightening"],
    tags: ["minimalist", "serum", "skincare", "niacinamide", "face"],
    variants: [
      { size: "30ml", color: "N/A", sku: "MIN-NIA-30ML", additionalPrice: p(0), stock: 300 },
      { size: "50ml", color: "N/A", sku: "MIN-NIA-50ML", additionalPrice: p(200), stock: 200 },
    ],
    isActive: true,
  },
  {
    name: "Maybelline Fit Me Matte+Poreless Foundation",
    slug: "maybelline-fit-me-matte-poreless-foundation",
    description: "Maybelline Fit Me Matte+Poreless liquid foundation with SPF 22, natural finish and 12hr wear.",
    price: p(499), discountedPrice: p(399), stock: 300,
    category: cm["beauty"],
    images: ["https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.4, totalReviews: 8901,
    features: ["SPF 22", "Matte Finish", "Pore Minimizing", "12hr Wear", "30ml"],
    tags: ["maybelline", "foundation", "makeup", "face", "matte"],
    variants: [
      { color: "120 Classic Ivory", size: "30ml", sku: "MBL-FMF-120", additionalPrice: p(0), stock: 100 },
      { color: "220 Natural Beige", size: "30ml", sku: "MBL-FMF-220", additionalPrice: p(0), stock: 100 },
      { color: "330 Toffee", size: "30ml", sku: "MBL-FMF-330", additionalPrice: p(0), stock: 100 },
    ],
    isActive: true,
  },
  {
    name: "Forest Essentials Facial Ubtan",
    slug: "forest-essentials-facial-ubtan",
    description: "Forest Essentials Facial Ubtan with pure Ayurvedic herbs, saffron and sandalwood for glowing skin.",
    price: p(1295), discountedPrice: p(1099), stock: 100,
    category: cm["beauty"],
    images: ["https://images.unsplash.com/photo-1556228578-8c89e6adf883?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.5, totalReviews: 2345,
    features: ["Ayurvedic Formula", "Saffron & Sandalwood", "Brightening", "Exfoliating", "100g"],
    tags: ["forest-essentials", "ubtan", "skincare", "ayurvedic", "luxury"],
    variants: [
      { size: "100g", color: "N/A", sku: "FE-UBTAN-100G", additionalPrice: p(0), stock: 100 },
    ],
    isActive: true,
  },
];

const getGrocery = (cm: Record<string, mongoose.Types.ObjectId>) => [
  {
    name: "Organic India Tulsi Green Tea",
    slug: "organic-india-tulsi-green-tea",
    description: "Organic India Tulsi Green Tea, 25 bags. Immunity booster with antioxidants and no artificial flavors.",
    price: p(199), discountedPrice: p(159), stock: 500,
    category: cm["grocery"],
    images: ["https://images.unsplash.com/photo-1556679343-c7306c1976bc?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1544787219-7f47ccb76574?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.4, totalReviews: 9876,
    features: ["Organic Certified", "25 Tea Bags", "Immunity Booster", "No Artificial Flavors", "Caffeine Free"],
    tags: ["organic", "tea", "health", "grocery", "tulsi"],
    variants: [
      { size: "25 Bags", color: "N/A", sku: "OI-TEA-25", additionalPrice: p(0), stock: 250 },
      { size: "50 Bags", color: "N/A", sku: "OI-TEA-50", additionalPrice: p(150), stock: 250 },
    ],
    isActive: true,
  },
  {
    name: "Tata Salt Lite Low Sodium",
    slug: "tata-salt-lite-low-sodium",
    description: "Tata Salt Lite with 15% less sodium, iodized for healthy living. Free flow formula.",
    price: p(45), discountedPrice: p(40), stock: 1000,
    category: cm["grocery"],
    images: ["https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1556679343-c7306c1976bc?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.2, totalReviews: 3456,
    features: ["15% Less Sodium", "Iodized", "Free Flow", "1kg Pack", "Vacuum Evaporated"],
    tags: ["tata", "salt", "grocery", "health", "staples"],
    variants: [
      { size: "1kg", color: "N/A", sku: "TATA-SALT-1KG", additionalPrice: p(0), stock: 500 },
      { size: "2kg", color: "N/A", sku: "TATA-SALT-2KG", additionalPrice: p(40), stock: 500 },
    ],
    isActive: true,
  },
  {
    name: "Amul Butter Pasteurised 500g",
    slug: "amul-butter-pasteurised-500g",
    description: "Amul pasteurised butter made from fresh cream. Rich taste, perfect for cooking and spreading.",
    price: p(275), discountedPrice: p(260), stock: 800,
    category: cm["grocery"],
    images: ["https://images.unsplash.com/photo-1550583724-b2692b85b150?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.7, totalReviews: 15432,
    features: ["Pasteurised", "Fresh Cream", "500g Pack", "No Preservatives", "Rich Taste"],
    tags: ["amul", "butter", "dairy", "grocery", "cooking"],
    variants: [
      { size: "100g", color: "N/A", sku: "AMUL-BUT-100G", additionalPrice: p(-220), stock: 300 },
      { size: "500g", color: "N/A", sku: "AMUL-BUT-500G", additionalPrice: p(0), stock: 500 },
    ],
    isActive: true,
  },
  {
    name: "Aashirvaad Atta Whole Wheat 10kg",
    slug: "aashirvaad-atta-whole-wheat-10kg",
    description: "Aashirvaad Superior MP Atta made from 100% whole wheat. Soft rotis every time.",
    price: p(499), discountedPrice: p(449), stock: 600,
    category: cm["grocery"],
    images: ["https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.5, totalReviews: 21345,
    features: ["100% Whole Wheat", "Superior MP Wheat", "Soft Rotis", "10kg Pack", "No Maida"],
    tags: ["aashirvaad", "atta", "wheat", "grocery", "staples"],
    variants: [
      { size: "5kg", color: "N/A", sku: "AASH-ATTA-5KG", additionalPrice: p(-250), stock: 300 },
      { size: "10kg", color: "N/A", sku: "AASH-ATTA-10KG", additionalPrice: p(0), stock: 300 },
    ],
    isActive: true,
  },
  {
    name: "Nescafe Classic Instant Coffee 200g",
    slug: "nescafe-classic-instant-coffee-200g",
    description: "Nescafe Classic 100% pure coffee with rich aroma and bold taste. Perfect for any time of day.",
    price: p(399), discountedPrice: p(349), stock: 700,
    category: cm["grocery"],
    images: ["https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1544787219-7f47ccb76574?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.5, totalReviews: 18765,
    features: ["100% Pure Coffee", "Rich Aroma", "Bold Taste", "200g Jar", "Instant Dissolve"],
    tags: ["nescafe", "coffee", "instant", "grocery", "beverages"],
    variants: [
      { size: "100g", color: "N/A", sku: "NES-CLS-100G", additionalPrice: p(-200), stock: 350 },
      { size: "200g", color: "N/A", sku: "NES-CLS-200G", additionalPrice: p(0), stock: 350 },
    ],
    isActive: true,
  },
];

const getAppliances = (cm: Record<string, mongoose.Types.ObjectId>) => [
  {
    name: "LG 260L Frost Free Double Door Refrigerator",
    slug: "lg-260l-frost-free-double-door-refrigerator",
    description: "LG 260L frost-free double door refrigerator with Smart Inverter Compressor, 5-star rating and 10-year warranty.",
    price: p(32990), discountedPrice: p(27990), stock: 18,
    category: cm["appliances"],
    images: ["https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.5, totalReviews: 2341,
    features: ["Smart Inverter Compressor", "Frost Free", "260L Capacity", "5 Star Rating", "10 Year Warranty"],
    tags: ["lg", "refrigerator", "appliance", "frost-free", "kitchen"],
    variants: [
      { color: "Shiny Steel", size: "260L", sku: "LG-REF-260-SS", additionalPrice: p(0), stock: 9 },
      { color: "Scarlet Charm", size: "260L", sku: "LG-REF-260-SC", additionalPrice: p(0), stock: 9 },
    ],
    isActive: true,
  },
  {
    name: "IFB 6.5kg Front Load Washing Machine",
    slug: "ifb-6-5kg-front-load-washing-machine",
    description: "IFB 6.5kg front load washing machine with 3D wash system, in-built heater and 1000 RPM spin speed.",
    price: p(34990), discountedPrice: p(28990), stock: 12,
    category: cm["appliances"],
    images: ["https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.4, totalReviews: 1876,
    features: ["6.5kg Capacity", "3D Wash System", "In-built Heater", "1000 RPM", "4 Star Rating"],
    tags: ["ifb", "washing-machine", "appliance", "front-load"],
    variants: [
      { color: "White", size: "6.5kg", sku: "IFB-WM-6.5-WHT", additionalPrice: p(0), stock: 12 },
    ],
    isActive: true,
  },
  {
    name: "Philips HL7756 Mixer Grinder 750W",
    slug: "philips-hl7756-mixer-grinder-750w",
    description: "Philips HL7756 750W mixer grinder with 3 stainless steel jars, 3-speed control and turbo function.",
    price: p(3995), discountedPrice: p(3295), stock: 80,
    category: cm["appliances"],
    images: ["https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.4, totalReviews: 5432,
    features: ["750W Motor", "3 Stainless Steel Jars", "3-Speed Control", "Turbo Function", "2 Year Warranty"],
    tags: ["philips", "mixer-grinder", "kitchen", "appliance"],
    variants: [
      { color: "White/Blue", size: "750W", sku: "PHL-MG-750-WB", additionalPrice: p(0), stock: 40 },
      { color: "Black/Silver", size: "750W", sku: "PHL-MG-750-BS", additionalPrice: p(0), stock: 40 },
    ],
    isActive: true,
  },
  {
    name: "Voltas 1.5 Ton 5 Star Inverter AC",
    slug: "voltas-1-5-ton-5-star-inverter-ac",
    description: "Voltas 1.5 Ton 5-star inverter split AC with 4-in-1 adjustable mode, auto-clean and Wi-Fi control.",
    price: p(42990), discountedPrice: p(36990), stock: 20,
    category: cm["appliances"],
    images: ["https://images.unsplash.com/photo-1585771724684-38269d6639fd?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.3, totalReviews: 1234,
    features: ["5 Star Rating", "Inverter Compressor", "4-in-1 Adjustable", "Auto Clean", "Wi-Fi Control"],
    tags: ["voltas", "ac", "air-conditioner", "inverter", "appliance"],
    variants: [
      { size: "1 Ton", color: "White", sku: "VLT-AC-1T-WHT", additionalPrice: p(-6000), stock: 10 },
      { size: "1.5 Ton", color: "White", sku: "VLT-AC-1.5T-WHT", additionalPrice: p(0), stock: 10 },
    ],
    isActive: true,
  },
  {
    name: "Instant Pot Duo 7-in-1 Electric Pressure Cooker",
    slug: "instant-pot-duo-7-in-1",
    description: "Instant Pot Duo 7-in-1 electric pressure cooker — pressure cook, slow cook, rice cooker, steamer, sauté, yogurt maker and warmer.",
    price: p(8995), discountedPrice: p(7495), stock: 45,
    category: cm["appliances"],
    images: ["https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.6, totalReviews: 7654,
    features: ["7-in-1 Functions", "5.7L Capacity", "14 Smart Programs", "Stainless Steel Inner Pot", "Safety Certified"],
    tags: ["instant-pot", "pressure-cooker", "kitchen", "appliance", "multi-cooker"],
    variants: [
      { size: "3L", color: "Silver/Black", sku: "IP-DUO-3L", additionalPrice: p(-2000), stock: 20 },
      { size: "5.7L", color: "Silver/Black", sku: "IP-DUO-5.7L", additionalPrice: p(0), stock: 25 },
    ],
    isActive: true,
  },
];

const getSports = (cm: Record<string, mongoose.Types.ObjectId>) => [
  {
    name: "Cosco Torino Football Size 5",
    slug: "cosco-torino-football-size-5",
    description: "Cosco Torino football size 5, FIFA approved for professional matches. 32-panel butyl bladder construction.",
    price: p(899), discountedPrice: p(699), stock: 150,
    category: cm["sports"],
    images: ["https://images.unsplash.com/photo-1575361204480-aadea25e6e68?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1553778263-73a83bab9b0c?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.3, totalReviews: 2345,
    features: ["Size 5", "FIFA Approved", "32 Panel", "Butyl Bladder", "Machine Stitched"],
    tags: ["cosco", "football", "sports", "outdoor", "soccer"],
    variants: [
      { color: "Black/White", size: "Size 5", sku: "COSCO-FB-5-BW", additionalPrice: p(0), stock: 75 },
      { color: "Yellow/Black", size: "Size 5", sku: "COSCO-FB-5-YB", additionalPrice: p(0), stock: 75 },
    ],
    isActive: true,
  },
  {
    name: "Boldfit Gym Gloves with Wrist Support",
    slug: "boldfit-gym-gloves-wrist-support",
    description: "Boldfit gym gloves with wrist support for weightlifting and cross training. Anti-slip grip and breathable material.",
    price: p(599), discountedPrice: p(399), stock: 300,
    category: cm["sports"],
    images: ["https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.2, totalReviews: 4567,
    features: ["Wrist Support", "Anti-Slip Grip", "Breathable Material", "Unisex", "Machine Washable"],
    tags: ["boldfit", "gym", "gloves", "fitness", "weightlifting"],
    variants: [
      { size: "S/M", color: "Black", sku: "BF-GLOVE-SM-BLK", additionalPrice: p(0), stock: 100 },
      { size: "L/XL", color: "Black", sku: "BF-GLOVE-LXL-BLK", additionalPrice: p(0), stock: 100 },
      { size: "L/XL", color: "Blue", sku: "BF-GLOVE-LXL-BLU", additionalPrice: p(0), stock: 100 },
    ],
    isActive: true,
  },
  {
    name: "Yonex Astrox 88S Badminton Racket",
    slug: "yonex-astrox-88s-badminton-racket",
    description: "Yonex Astrox 88S badminton racket with Rotational Generator System for steep attacking smashes.",
    price: p(8999), discountedPrice: p(7499), stock: 40,
    category: cm["sports"],
    images: ["https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1617083934555-ac7b4d500c2e?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.7, totalReviews: 876,
    features: ["Rotational Generator System", "Graphite Frame", "Head Heavy Balance", "4U Weight", "Steep Smash"],
    tags: ["yonex", "badminton", "racket", "sports", "indoor"],
    variants: [
      { color: "Dark Navy", size: "4U G5", sku: "YNX-AX88S-4U-G5", additionalPrice: p(0), stock: 20 },
      { color: "Dark Navy", size: "3U G4", sku: "YNX-AX88S-3U-G4", additionalPrice: p(500), stock: 20 },
    ],
    isActive: true,
  },
  {
    name: "Decathlon Kiprun KS500 Running Shoes",
    slug: "decathlon-kiprun-ks500-running-shoes",
    description: "Decathlon Kiprun KS500 running shoes with cushioned midsole, breathable mesh upper and durable rubber outsole.",
    price: p(4999), discountedPrice: p(3999), stock: 100,
    category: cm["sports"],
    images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1608231387042-66d1773070a5?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.5, totalReviews: 3210,
    features: ["Cushioned Midsole", "Breathable Mesh", "Durable Rubber Outsole", "Lightweight", "Reflective Details"],
    tags: ["decathlon", "running", "shoes", "sports", "fitness"],
    variants: [
      { size: "UK 7", color: "Black/Red", sku: "DCT-KS500-7-BR", additionalPrice: p(0), stock: 25 },
      { size: "UK 8", color: "Black/Red", sku: "DCT-KS500-8-BR", additionalPrice: p(0), stock: 25 },
      { size: "UK 9", color: "Blue/White", sku: "DCT-KS500-9-BW", additionalPrice: p(0), stock: 25 },
      { size: "UK 10", color: "Blue/White", sku: "DCT-KS500-10-BW", additionalPrice: p(0), stock: 25 },
    ],
    isActive: true,
  },
  {
    name: "Nivia Storm Football Boots",
    slug: "nivia-storm-football-boots",
    description: "Nivia Storm football boots with synthetic upper, moulded studs and ankle support for firm ground play.",
    price: p(1999), discountedPrice: p(1499), stock: 80,
    category: cm["sports"],
    images: ["https://images.unsplash.com/photo-1553778263-73a83bab9b0c?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1575361204480-aadea25e6e68?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.1, totalReviews: 1234,
    features: ["Synthetic Upper", "Moulded Studs", "Ankle Support", "Firm Ground", "Lightweight"],
    tags: ["nivia", "football", "boots", "sports", "outdoor"],
    variants: [
      { size: "UK 7", color: "Black/Yellow", sku: "NIV-STM-7-BY", additionalPrice: p(0), stock: 20 },
      { size: "UK 8", color: "Black/Yellow", sku: "NIV-STM-8-BY", additionalPrice: p(0), stock: 20 },
      { size: "UK 9", color: "Black/Yellow", sku: "NIV-STM-9-BY", additionalPrice: p(0), stock: 20 },
      { size: "UK 10", color: "Black/Yellow", sku: "NIV-STM-10-BY", additionalPrice: p(0), stock: 20 },
    ],
    isActive: true,
  },
  {
    name: "Strauss Yoga Mat 6mm Anti-Slip",
    slug: "strauss-yoga-mat-6mm-anti-slip",
    description: "Strauss 6mm thick anti-slip yoga mat with carrying strap. Ideal for yoga, pilates and floor exercises.",
    price: p(999), discountedPrice: p(749), stock: 250,
    category: cm["sports"],
    images: ["https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=800&auto=format&fit=crop", "https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=800&auto=format&fit=crop"],
    averageRating: 4.3, totalReviews: 6789,
    features: ["6mm Thickness", "Anti-Slip Surface", "Carrying Strap", "183x61cm", "Eco-Friendly TPE"],
    tags: ["strauss", "yoga", "mat", "fitness", "exercise"],
    variants: [
      { color: "Purple", size: "6mm", sku: "STR-YM-6MM-PUR", additionalPrice: p(0), stock: 80 },
      { color: "Blue", size: "6mm", sku: "STR-YM-6MM-BLU", additionalPrice: p(0), stock: 80 },
      { color: "Black", size: "6mm", sku: "STR-YM-6MM-BLK", additionalPrice: p(0), stock: 90 },
    ],
    isActive: true,
  },
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log("✅ Connected to MongoDB");

  // Clear existing data
  await Promise.all([
    Product.deleteMany({}),
    Category.deleteMany({}),
    Banner.deleteMany({}),
    Announcement.deleteMany({}),
    User.deleteMany({}),
    Review.deleteMany({}),
  ]);
  console.log("🗑️  Cleared existing data");

  // Seed categories
  const insertedCategories = await Category.insertMany(categoriesData);
  const cm: Record<string, mongoose.Types.ObjectId> = {};
  for (const cat of insertedCategories) {
    cm[cat.slug] = cat._id as mongoose.Types.ObjectId;
  }
  console.log(`✅ Seeded ${insertedCategories.length} categories`);

  // Seed banners & announcements
  await Banner.insertMany(bannersData);
  await Announcement.insertMany(announcementsData);
  console.log("✅ Seeded banners & announcements");

  // Seed all products
  const allProducts = [
    ...getMobiles(cm),
    ...getElectronics(cm),
    ...getFashion(cm),
    ...getHome(cm),
    ...getBeauty(cm),
    ...getGrocery(cm),
    ...getAppliances(cm),
    ...getSports(cm),
  ];
  const insertedProducts = await Product.insertMany(allProducts);
  console.log(`✅ Seeded ${insertedProducts.length} products`);

  // Seed admin user + reviewer users
  const hashedPassword = await bcrypt.hash("Admin@123", 10);
  const adminUser = await User.create({
    name: "Impulse Admin",
    email: "admin@impulse.com",
    password: hashedPassword,
    role: "admin",
    isVerified: true,
  });

  const reviewerNames = ["Avantika Sharma", "Rohan Mehta", "Priya Kapoor", "Arjun Nair", "Sneha Iyer"];
  const reviewerUsers = await Promise.all(
    reviewerNames.map((name, i) =>
      User.create({
        name,
        email: `reviewer${i + 1}@impulse.com`,
        password: hashedPassword,
        role: "customer",
        isVerified: true,
      })
    )
  );
  console.log("✅ Seeded admin + reviewer users");

  // Seed reviews — 2-3 per product for first 15 products
  const reviewTemplates = [
    { rating: 5, comment: "Absolutely loving this product! Build quality feels premium and delivery was super fast. Totally worth the price." },
    { rating: 4, comment: "Great value for money. Performance is smooth and packaging was secure. Would definitely recommend." },
    { rating: 5, comment: "Exceeded my expectations! Looks exactly like the pictures and works flawlessly." },
    { rating: 4, comment: "Very good product. Setup was easy and it works exactly as described. Happy with the purchase." },
    { rating: 5, comment: "Outstanding quality! I've been using it for a week now and it's been perfect. Fast shipping too." },
    { rating: 3, comment: "Decent product for the price. Does what it says, nothing extraordinary but no complaints either." },
    { rating: 5, comment: "Best purchase I've made this year. The quality is top-notch and customer support was very helpful." },
    { rating: 4, comment: "Really impressed with the build quality. Looks premium and feels durable. Highly recommended." },
  ];

  const reviewDocs: any[] = [];
  for (let pi = 0; pi < Math.min(insertedProducts.length, 20); pi++) {
    const product = insertedProducts[pi];
    const numReviews = 2 + (pi % 2); // 2 or 3 reviews per product
    for (let ri = 0; ri < numReviews; ri++) {
      const template = reviewTemplates[(pi + ri) % reviewTemplates.length];
      reviewDocs.push({
        user: reviewerUsers[ri % reviewerUsers.length]._id,
        product: product._id,
        rating: template.rating,
        comment: template.comment,
        isVerifiedPurchase: true,
      });
    }
  }
  await Review.insertMany(reviewDocs);

  // Update averageRating & totalReviews on products
  for (const product of insertedProducts.slice(0, 20)) {
    const productReviews = reviewDocs.filter(r => r.product.toString() === product._id.toString());
    if (productReviews.length > 0) {
      const avg = productReviews.reduce((s, r) => s + r.rating, 0) / productReviews.length;
      await Product.findByIdAndUpdate(product._id, {
        averageRating: Math.round(avg * 10) / 10,
        totalReviews: productReviews.length,
      });
    }
  }
  console.log(`✅ Seeded ${reviewDocs.length} reviews`);

  await mongoose.disconnect();
  console.log("🎉 Seeding complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seeding failed:", err);
  process.exit(1);
});
