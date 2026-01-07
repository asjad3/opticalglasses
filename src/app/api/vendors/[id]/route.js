import { NextResponse } from "next/server";
import getDb from "@/lib/db";

// GET single vendor by ID
export async function GET(req, { params }) {
  try {
    const { id } = await params;
    const db = getDb();
    
    const vendor = db.prepare(`
      SELECT 
        id,
        name,
        company,
        email,
        phone,
        address,
        city,
        gst_number as gstNumber,
        pan_number as panNumber,
        balance,
        remarks,
        active,
        created_at as createdAt,
        updated_at as updatedAt
      FROM vendors 
      WHERE id = ?
    `).get(id);

    if (!vendor) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }

    return NextResponse.json(vendor);
  } catch (error) {
    console.error("Error fetching vendor:", error);
    return NextResponse.json({ error: "Failed to fetch vendor" }, { status: 500 });
  }
}

// PUT update vendor
export async function PUT(req, { params }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { name, company, email, phone, address, city, gstNumber, panNumber, balance, remarks, active } = body;

    const db = getDb();
    
    // Check if vendor exists
    const existing = db.prepare("SELECT id FROM vendors WHERE id = ?").get(id);
    if (!existing) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }

    db.prepare(`
      UPDATE vendors 
      SET name = ?,
          company = ?,
          email = ?,
          phone = ?,
          address = ?,
          city = ?,
          gst_number = ?,
          pan_number = ?,
          balance = ?,
          remarks = ?,
          active = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      name,
      company || null,
      email || null,
      phone || null,
      address || null,
      city || null,
      gstNumber || null,
      panNumber || null,
      parseFloat(balance) || 0,
      remarks || null,
      active !== undefined ? (active ? 1 : 0) : 1,
      id
    );

    const updatedVendor = db.prepare(`
      SELECT 
        id,
        name,
        company,
        email,
        phone,
        address,
        city,
        gst_number as gstNumber,
        pan_number as panNumber,
        balance,
        remarks,
        active,
        created_at as createdAt,
        updated_at as updatedAt
      FROM vendors 
      WHERE id = ?
    `).get(id);

    return NextResponse.json(updatedVendor);
  } catch (error) {
    console.error("Error updating vendor:", error);
    return NextResponse.json({ error: "Failed to update vendor" }, { status: 500 });
  }
}

// DELETE vendor
export async function DELETE(req, { params }) {
  try {
    const { id } = await params;
    const db = getDb();
    
    // Check if vendor exists
    const existing = db.prepare("SELECT id FROM vendors WHERE id = ?").get(id);
    if (!existing) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }

    // Check for related purchases
    const purchaseCount = db.prepare("SELECT COUNT(*) as count FROM purchases WHERE vendor_id = ?").get(id);
    if (purchaseCount.count > 0) {
      return NextResponse.json(
        { error: "Cannot delete vendor with existing purchases" },
        { status: 400 }
      );
    }

    db.prepare("DELETE FROM vendors WHERE id = ?").run(id);

    return NextResponse.json({ message: "Vendor deleted successfully" });
  } catch (error) {
    console.error("Error deleting vendor:", error);
    return NextResponse.json({ error: "Failed to delete vendor" }, { status: 500 });
  }
}
