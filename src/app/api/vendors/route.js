import { NextResponse } from "next/server";
import getDb from "@/lib/db";

// GET all vendors
export async function GET() {
  try {
    const db = getDb();
    const vendors = db.prepare(`
      SELECT 
        id,
        name,
        contact_person as contactPerson,
        phone,
        email,
        address,
        remarks,
        active,
        created_at as createdAt,
        updated_at as updatedAt
      FROM vendors
      ORDER BY created_at DESC
    `).all();
    
    return NextResponse.json(vendors);
  } catch (error) {
    console.error("Error fetching vendors:", error);
    return NextResponse.json({ error: "Failed to fetch vendors" }, { status: 500 });
  }
}

// POST create new vendor
export async function POST(req) {
  try {
    const body = await req.json();
    const { name, contactPerson, phone, email, address, remarks, active = true } = body;

    if (!name) {
      return NextResponse.json(
        { error: "Vendor name is required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const result = db.prepare(`
      INSERT INTO vendors (name, contact_person, phone, email, address, remarks, active)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(name, contactPerson || null, phone || null, email || null, address || null, remarks || null, active ? 1 : 0);

    const newVendor = db.prepare(`
      SELECT 
        id,
        name,
        contact_person as contactPerson,
        phone,
        email,
        address,
        remarks,
        active,
        created_at as createdAt
      FROM vendors 
      WHERE id = ?
    `).get(result.lastInsertRowid);

    return NextResponse.json(newVendor, { status: 201 });
  } catch (error) {
    console.error("Error creating vendor:", error);
    return NextResponse.json({ error: "Failed to create vendor" }, { status: 500 });
  }
}
