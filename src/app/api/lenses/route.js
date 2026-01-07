import { NextResponse } from "next/server";
import getDb from "@/lib/db";

// GET all lenses
export async function GET() {
  try {
    const db = getDb();
    const lenses = db.prepare(`
      SELECT 
        id,
        brand_name as brand,
        name,
        type,
        material,
        coating,
        cost,
        price,
        stock,
        remarks,
        active,
        created_at as createdAt,
        updated_at as updatedAt
      FROM lenses
      ORDER BY created_at DESC
    `).all();
    
    return NextResponse.json(lenses);
  } catch (error) {
    console.error("Error fetching lenses:", error);
    return NextResponse.json({ error: "Failed to fetch lenses" }, { status: 500 });
  }
}

// POST create new lens
export async function POST(req) {
  try {
    const body = await req.json();
    const { brand, name, type, material, coating, cost, price, stock, remarks, active = true } = body;

    if (!name) {
      return NextResponse.json(
        { error: "Lens name is required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const result = db.prepare(`
      INSERT INTO lenses (brand_name, name, type, material, coating, cost, price, stock, remarks, active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      brand || null,
      name,
      type || null,
      material || null,
      coating || null,
      parseFloat(cost) || 0,
      parseFloat(price) || 0,
      parseInt(stock) || 0,
      remarks || null,
      active ? 1 : 0
    );

    const newLens = db.prepare(`
      SELECT 
        id,
        brand_name as brand,
        name,
        type,
        material,
        coating,
        cost,
        price,
        stock,
        remarks,
        active,
        created_at as createdAt
      FROM lenses 
      WHERE id = ?
    `).get(result.lastInsertRowid);

    return NextResponse.json(newLens, { status: 201 });
  } catch (error) {
    console.error("Error creating lens:", error);
    return NextResponse.json({ error: "Failed to create lens" }, { status: 500 });
  }
}
