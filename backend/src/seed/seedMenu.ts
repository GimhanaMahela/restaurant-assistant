import { db } from "../config/database.js";
import { sampleMenuItems } from "./sample-menu-data.js";
import { ingestDocuments } from "../services/vectorstore.service.js";
import { Document } from "@langchain/core/documents";

async function seed() {
  console.log("🌱 Starting database seed...\n");

  // Clear existing menu items
  db.prepare("DELETE FROM menu_items").run();
  console.log("  Cleared existing menu items.");

  // Insert sample menu items into SQLite
  const insertStmt = db.prepare(
    "INSERT INTO menu_items (name, description, price, category, dietary_tags, available) VALUES (?, ?, ?, ?, ?, 1)"
  );

  const insertMany = db.transaction(() => {
    for (const item of sampleMenuItems) {
      insertStmt.run(
        item.name,
        item.description,
        item.price,
        item.category,
        JSON.stringify(item.dietary_tags || [])
      );
    }
  });

  insertMany();
  console.log(`  Inserted ${sampleMenuItems.length} menu items into SQLite.\n`);

  // Convert menu items to documents for ChromaDB
  console.log("📚 Ingesting menu items into ChromaDB...");
  const documents: Document[] = sampleMenuItems.map(
    (item) =>
      new Document({
        pageContent: `[${item.category.toUpperCase()}] ${item.name} - $${item.price.toFixed(2)}. ${item.description}. Dietary info: ${(item.dietary_tags || []).join(", ") || "none"}.`,
        metadata: {
          source: "seed-data",
          category: item.category,
          name: item.name,
          price: item.price.toString(),
        },
      })
  );

  try {
    await ingestDocuments(documents);
    console.log(`  Ingested ${documents.length} documents into ChromaDB.\n`);
  } catch (error) {
    console.error("  ⚠️  Failed to ingest into ChromaDB. Is ChromaDB running?");
    console.error(`  Error: ${(error as Error).message}`);
    console.log("  You can start ChromaDB with: docker-compose up -d\n");
  }

  console.log("✅ Seed complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
