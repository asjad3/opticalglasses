import { NextResponse } from "next/server";
import getDb from "@/lib/db";

// GET all settings
export async function GET() {
  try {
    const db = getDb();
    const settings = db.prepare("SELECT * FROM settings").all();
    
    // Convert to key-value object
    const settingsObj = {};
    for (const setting of settings) {
      settingsObj[setting.key] = setting.value;
    }
    
    return NextResponse.json(settingsObj);
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

// POST/PUT update settings
export async function POST(req) {
  try {
    const body = await req.json();

    const db = getDb();
    
    const upsert = db.prepare(`
      INSERT INTO settings (key, value) VALUES (?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
    `);

    const updateMany = db.transaction((settings) => {
      for (const [key, value] of Object.entries(settings)) {
        upsert.run(key, String(value));
      }
    });

    updateMany(body);

    // Return updated settings
    const settings = db.prepare("SELECT * FROM settings").all();
    const settingsObj = {};
    for (const setting of settings) {
      settingsObj[setting.key] = setting.value;
    }
    
    return NextResponse.json(settingsObj);
  } catch (error) {
    console.error("Error updating settings:", error);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
