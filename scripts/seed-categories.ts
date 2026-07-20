import "dotenv/config";
import { MongoClient, ObjectId } from "mongodb";
import type { Category } from "../src/types/category.types.js";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set in .env");
  process.exit(1);
}

const client = new MongoClient(uri);

const categoriesToSeed = [
  // Parent 1
  {
    name: "Phones & Tablets",
    slug: "phones-tablets",
    parentId: null,
    path: "phones-tablets",
    attributeSchema: [],
    isActive: true,
    sortOrder: 1,
  },
  // Parent 2
  {
    name: "PC & Components",
    slug: "pc-components",
    parentId: null,
    path: "pc-components",
    attributeSchema: [],
    isActive: true,
    sortOrder: 2,
  },
  // Parent 3
  {
    name: "Small Electronics & Accessories",
    slug: "small-electronics",
    parentId: null,
    path: "small-electronics",
    attributeSchema: [],
    isActive: true,
    sortOrder: 3,
  },
];

const leafCategoriesToSeed = [
  // under Phones & Tablets
  {
    parentSlug: "phones-tablets",
    name: "Smartphones",
    slug: "smartphones",
    path: "phones-tablets.smartphones",
    isActive: true,
    sortOrder: 1,
    attributeSchema: [
      { key: "brand", label: "Brand", type: "string", filterable: true, required: true },
      { key: "model", label: "Model", type: "string", filterable: true, required: true },
      { key: "storage_gb", label: "Storage", type: "number", unit: "GB", filterable: true, required: true },
      { key: "ram_gb", label: "RAM", type: "number", unit: "GB", filterable: true, required: false },
      { key: "condition_grade", label: "Condition Grade", type: "enum", options: ["new", "like_new", "good", "fair"], filterable: true, required: true },
      { key: "color", label: "Color", type: "string", filterable: true, required: false },
      { key: "battery_health_pct", label: "Battery Health", type: "number", unit: "%", filterable: false, required: false },
    ],
  },
  {
    parentSlug: "phones-tablets",
    name: "Tablets",
    slug: "tablets",
    path: "phones-tablets.tablets",
    isActive: true,
    sortOrder: 2,
    attributeSchema: [
      { key: "brand", label: "Brand", type: "string", filterable: true, required: true },
      { key: "model", label: "Model", type: "string", filterable: true, required: true },
      { key: "storage_gb", label: "Storage", type: "number", unit: "GB", filterable: true, required: false },
      { key: "screen_size_inch", label: "Screen Size", type: "number", unit: "in", filterable: true, required: false },
      { key: "condition_grade", label: "Condition Grade", type: "enum", options: ["new", "like_new", "good", "fair"], filterable: true, required: true },
      { key: "color", label: "Color", type: "string", filterable: false, required: false },
    ],
  },
  // under PC & Components
  {
    parentSlug: "pc-components",
    name: "Monitors",
    slug: "monitors",
    path: "pc-components.monitors",
    isActive: true,
    sortOrder: 1,
    attributeSchema: [
      { key: "brand", label: "Brand", type: "string", filterable: true, required: true },
      { key: "screen_size_inch", label: "Screen Size", type: "number", unit: "in", filterable: true, required: false },
      { key: "resolution", label: "Resolution", type: "enum", options: ["HD", "FHD", "QHD", "4K"], filterable: true, required: false },
      { key: "refresh_rate_hz", label: "Refresh Rate", type: "number", unit: "Hz", filterable: true, required: false },
      { key: "panel_type", label: "Panel Type", type: "enum", options: ["IPS", "VA", "TN", "OLED"], filterable: true, required: false },
      { key: "condition_grade", label: "Condition Grade", type: "enum", options: ["new", "like_new", "good", "fair"], filterable: true, required: true },
    ],
  },
  {
    parentSlug: "pc-components",
    name: "Peripherals",
    slug: "peripherals",
    path: "pc-components.peripherals",
    isActive: true,
    sortOrder: 2,
    attributeSchema: [
      { key: "brand", label: "Brand", type: "string", filterable: true, required: true },
      { key: "type", label: "Type", type: "enum", options: ["keyboard", "mouse", "headset", "webcam", "speaker"], filterable: true, required: true },
      { key: "connectivity", label: "Connectivity", type: "enum", options: ["wired", "wireless", "bluetooth"], filterable: true, required: false },
      { key: "condition_grade", label: "Condition Grade", type: "enum", options: ["new", "like_new", "good", "fair"], filterable: true, required: true },
    ],
  },
  {
    parentSlug: "pc-components",
    name: "Monitor Lights",
    slug: "monitor-lights",
    path: "pc-components.monitor-lights",
    isActive: true,
    sortOrder: 3,
    attributeSchema: [
      { key: "brand", label: "Brand", type: "string", filterable: true, required: false },
      { key: "brightness_lumens", label: "Brightness", type: "number", unit: "lm", filterable: true, required: false },
      { key: "color_temp_k", label: "Color Temperature", type: "number", unit: "K", filterable: true, required: false },
      { key: "power_source", label: "Power Source", type: "enum", options: ["usb", "battery", "plug"], filterable: true, required: false },
      { key: "condition_grade", label: "Condition Grade", type: "enum", options: ["new", "like_new", "good", "fair"], filterable: true, required: true },
    ],
  },
  // under Small Electronics
  {
    parentSlug: "small-electronics",
    name: "Hand Fans",
    slug: "hand-fans",
    path: "small-electronics.hand-fans",
    isActive: true,
    sortOrder: 1,
    attributeSchema: [
      { key: "brand", label: "Brand", type: "string", filterable: true, required: false },
      { key: "power_source", label: "Power Source", type: "enum", options: ["usb", "battery", "rechargeable"], filterable: true, required: false },
      { key: "battery_life_hrs", label: "Battery Life", type: "number", unit: "hrs", filterable: true, required: false },
      { key: "speed_levels", label: "Speed Levels", type: "number", filterable: true, required: false },
      { key: "condition_grade", label: "Condition Grade", type: "enum", options: ["new", "like_new", "good", "fair"], filterable: true, required: true },
    ],
  },
  {
    parentSlug: "small-electronics",
    name: "Gadget Accessories",
    slug: "gadget-accessories",
    path: "small-electronics.gadget-accessories",
    isActive: true,
    sortOrder: 2,
    attributeSchema: [
      { key: "brand", label: "Brand", type: "string", filterable: true, required: false },
      { key: "type", label: "Type", type: "enum", options: ["cable", "charger", "case", "stand", "cleaning-kit"], filterable: true, required: true },
      { key: "compatibility", label: "Compatibility", type: "string", filterable: true, required: false },
      { key: "condition_grade", label: "Condition Grade", type: "enum", options: ["new", "like_new", "good", "fair"], filterable: true, required: true },
    ],
  },
];

async function seed() {
  try {
    await client.connect();
    const db = client.db("skydgets");
    const categoriesCollection = db.collection("categories");

    console.log("Seeding parent categories...");
    for (const parent of categoriesToSeed) {
      const existing = await categoriesCollection.findOne({ slug: parent.slug });
      if (existing) {
        await categoriesCollection.updateOne(
          { slug: parent.slug },
          { $set: { name: parent.name, path: parent.path, isActive: parent.isActive, sortOrder: parent.sortOrder, updatedAt: new Date() } }
        );
      } else {
        await categoriesCollection.insertOne({
          ...parent,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
    }

    console.log("Seeding leaf categories...");
    for (const leaf of leafCategoriesToSeed) {
      const parent = await categoriesCollection.findOne({ slug: leaf.parentSlug });
      if (!parent) {
        console.error(`Parent category ${leaf.parentSlug} not found for ${leaf.slug}`);
        continue;
      }

      const { parentSlug, ...leafData } = leaf;
      const doc = {
        ...leafData,
        parentId: parent._id,
        updatedAt: new Date(),
      };

      const existing = await categoriesCollection.findOne({ slug: leaf.slug });
      if (existing) {
        await categoriesCollection.updateOne(
          { slug: leaf.slug },
          { $set: doc }
        );
      } else {
        await categoriesCollection.insertOne({
          ...doc,
          createdAt: new Date(),
        });
      }
    }

    console.log("Categories seeded successfully!");
  } catch (error) {
    console.error("Error seeding categories:", error);
  } finally {
    await client.close();
  }
}

seed();
