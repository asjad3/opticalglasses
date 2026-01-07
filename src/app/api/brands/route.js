import { NextResponse } from "next/server";
import getDb from "@/lib/db";

// GET all brands
export async function GET() {
  try {
    const db = getDb();
    const brands = db.prepare(`
      SELECT 
        id,
        name as brand,
        type,
        remarks,
        active,
        created_at as createdAt,
        updated_at as updatedAt
      FROM brands
      ORDER BY created_at DESC
    `).all();
    
    return NextResponse.json(brands);
  } catch (error) {
    console.error("Error fetching brands:", error);
    return NextResponse.json({ error: "Failed to fetch brands" }, { status: 500 });
  }
}

// POST create new brand
export async function POST(req) {
  try {
    const body = await req.json();
    const { brand, type, remarks, active = true } = body;

    if (!brand || !type) {
      return NextResponse.json(
        { error: "Brand name and type are required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const result = db.prepare(`
      INSERT INTO brands (name, type, remarks, active)
      VALUES (?, ?, ?, ?)
    `).run(brand, type, remarks || null, active ? 1 : 0);

    const newBrand = db.prepare(`
      SELECT 
        id,
        name as brand,
        type,
        remarks,
        active,
        created_at as createdAt
      FROM brands 
      WHERE id = ?
    `).get(result.lastInsertRowid);

    return NextResponse.json(newBrand, { status: 201 });
  } catch (error) {
    console.error("Error creating brand:", error);
    return NextResponse.json({ error: "Failed to create brand" }, { status: 500 });
  }
}
