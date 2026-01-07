import { NextResponse } from "next/server";
import getDb from "@/lib/db";

// GET single lens by ID
export async function GET(req, { params }) {
  try {
    const { id } = await params;
    const db = getDb();
    
    const lens = db.prepare(`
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
      WHERE id = ?
    `).get(id);

    if (!lens) {
      return NextResponse.json({ error: "Lens not found" }, { status: 404 });
    }

    return NextResponse.json(lens);
  } catch (error) {
    console.error("Error fetching lens:", error);
    return NextResponse.json({ error: "Failed to fetch lens" }, { status: 500 });
  }
}

// PUT update lens
export async function PUT(req, { params }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { brand, name, type, material, coating, cost, price, stock, remarks, active } = body;

    const db = getDb();
    
    // Check if lens exists
    const existing = db.prepare("SELECT id FROM lenses WHERE id = ?").get(id);
    if (!existing) {
      return NextResponse.json({ error: "Lens not found" }, { status: 404 });
    }

    db.prepare(`
      UPDATE lenses 
      SET brand_name = ?,
          name = ?,
          type = ?,
          material = ?,
          coating = ?,
          cost = ?,
          price = ?,
          stock = ?,
          remarks = ?,
          active = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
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
      active ? 1 : 0,
      id
    );

    const updatedLens = db.prepare(`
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
      WHERE id = ?
    `).get(id);

    return NextResponse.json(updatedLens);
  } catch (error) {
    console.error("Error updating lens:", error);
    return NextResponse.json({ error: "Failed to update lens" }, { status: 500 });
  }
}

// DELETE lens
export async function DELETE(req, { params }) {
  try {
    const { id } = await params;
    const db = getDb();
    
    // Check if lens exists
    const existing = db.prepare("SELECT id FROM lenses WHERE id = ?").get(id);
    if (!existing) {
      return NextResponse.json({ error: "Lens not found" }, { status: 404 });
    }

    db.prepare("DELETE FROM lenses WHERE id = ?").run(id);

    return NextResponse.json({ message: "Lens deleted successfully" });
  } catch (error) {
    console.error("Error deleting lens:", error);
    return NextResponse.json({ error: "Failed to delete lens" }, { status: 500 });
  }
}
