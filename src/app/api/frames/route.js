import { NextResponse } from "next/server";
import getDb from "@/lib/db";

// GET all frames
export async function GET() {
  try {
    const db = getDb();
    const frames = db.prepare(`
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
      ORDER BY created_at DESC
    `).all();
    
    return NextResponse.json(frames);
  } catch (error) {
    console.error("Error fetching frames:", error);
    return NextResponse.json({ error: "Failed to fetch frames" }, { status: 500 });
  }
}

// POST create new frame
export async function POST(req) {
  try {
    const body = await req.json();
    const { brand, model, size, color, cost, price, barcode, stock, openingBalance, remarks, active = true } = body;

    if (!brand) {
      return NextResponse.json(
        { error: "Brand is required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const result = db.prepare(`
      INSERT INTO frames (brand_name, model, size, color, cost, price, barcode, stock, opening_balance, remarks, active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
      active ? 1 : 0
    );

    const newFrame = db.prepare(`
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
        created_at as createdAt
      FROM frames 
      WHERE id = ?
    `).get(result.lastInsertRowid);

    return NextResponse.json(newFrame, { status: 201 });
  } catch (error) {
    console.error("Error creating frame:", error);
    return NextResponse.json({ error: "Failed to create frame" }, { status: 500 });
  }
}
