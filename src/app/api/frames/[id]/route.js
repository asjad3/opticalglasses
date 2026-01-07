import { NextResponse } from "next/server";
import getDb from "@/lib/db";

// GET single frame
export async function GET(req, { params }) {
  try {
    const { id } = await params;
    const db = getDb();
    
    const frame = db.prepare(`
      SELECT 
        id,
        brand_name as brand,
        model,
        size,
        color,
        cost,
        price,
        barcode,
        stock,
        opening_balance as openingBalance,
        remarks,
        active,
        created_at as createdAt,
        updated_at as updatedAt
      FROM frames 
      WHERE id = ?
    `).get(id);

    if (!frame) {
      return NextResponse.json({ error: "Frame not found" }, { status: 404 });
    }

    return NextResponse.json(frame);
  } catch (error) {
    console.error("Error fetching frame:", error);
    return NextResponse.json({ error: "Failed to fetch frame" }, { status: 500 });
  }
}

// PUT update frame
export async function PUT(req, { params }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { brand, model, size, color, cost, price, barcode, stock, openingBalance, remarks, active } = body;

    if (!brand) {
      return NextResponse.json(
        { error: "Brand is required" },
        { status: 400 }
      );
    }

    const db = getDb();
    
    db.prepare(`
      UPDATE frames 
      SET brand_name = ?, model = ?, size = ?, color = ?, cost = ?, price = ?, 
          barcode = ?, stock = ?, opening_balance = ?, remarks = ?, active = ?, 
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      brand,
      model || null,
      size || null,
      color || null,
      parseFloat(cost) || 0,
      parseFloat(price) || 0,
      barcode || null,
      parseInt(stock) || 0,
      parseInt(openingBalance) || 0,
      remarks || null,
      active ? 1 : 0,
      id
    );

    const updated = db.prepare(`
      SELECT 
        id,
        brand_name as brand,
        model,
        size,
        color,
        cost,
        price,
        barcode,
        stock,
        opening_balance as openingBalance,
        remarks,
        active,
        created_at as createdAt,
        updated_at as updatedAt
      FROM frames 
      WHERE id = ?
    `).get(id);

    if (!updated) {
      return NextResponse.json({ error: "Frame not found" }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating frame:", error);
    return NextResponse.json({ error: "Failed to update frame" }, { status: 500 });
  }
}

// DELETE frame
export async function DELETE(req, { params }) {
  try {
    const { id } = await params;
    const db = getDb();
    
    const result = db.prepare("DELETE FROM frames WHERE id = ?").run(id);

    if (result.changes === 0) {
      return NextResponse.json({ error: "Frame not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Frame deleted successfully" });
  } catch (error) {
    console.error("Error deleting frame:", error);
    return NextResponse.json({ error: "Failed to delete frame" }, { status: 500 });
  }
}
