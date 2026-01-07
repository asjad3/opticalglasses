import { NextResponse } from "next/server";
import getDb from "@/lib/db";

// GET single brand
export async function GET(req, { params }) {
  try {
    const { id } = await params;
    const db = getDb();
    
    const brand = db.prepare(`
      SELECT 
        id,
        name as brand,
        type,
        remarks,
        active,
        created_at as createdAt,
        updated_at as updatedAt
      FROM brands 
      WHERE id = ?
    `).get(id);

    if (!brand) {
      return NextResponse.json({ error: "Brand not found" }, { status: 404 });
    }

    return NextResponse.json(brand);
  } catch (error) {
    console.error("Error fetching brand:", error);
    return NextResponse.json({ error: "Failed to fetch brand" }, { status: 500 });
  }
}

// PUT update brand
export async function PUT(req, { params }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { brand, type, remarks, active } = body;

    if (!brand || !type) {
      return NextResponse.json(
        { error: "Brand name and type are required" },
        { status: 400 }
      );
    }

    const db = getDb();
    
    db.prepare(`
      UPDATE brands 
      SET name = ?, type = ?, remarks = ?, active = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(brand, type, remarks || null, active ? 1 : 0, id);

    const updated = db.prepare(`
      SELECT 
        id,
        name as brand,
        type,
        remarks,
        active,
        created_at as createdAt,
        updated_at as updatedAt
      FROM brands 
      WHERE id = ?
    `).get(id);

    if (!updated) {
      return NextResponse.json({ error: "Brand not found" }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating brand:", error);
    return NextResponse.json({ error: "Failed to update brand" }, { status: 500 });
  }
}

// DELETE brand
export async function DELETE(req, { params }) {
  try {
    const { id } = await params;
    const db = getDb();
    
    const result = db.prepare("DELETE FROM brands WHERE id = ?").run(id);

    if (result.changes === 0) {
      return NextResponse.json({ error: "Brand not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Brand deleted successfully" });
  } catch (error) {
    console.error("Error deleting brand:", error);
    return NextResponse.json({ error: "Failed to delete brand" }, { status: 500 });
  }
}
