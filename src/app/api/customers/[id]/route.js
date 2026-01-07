import { NextResponse } from "next/server";
import getDb from "@/lib/db";

// GET single customer
export async function GET(req, { params }) {
  try {
    const { id } = await params;
    const db = getDb();
    
    const customer = db.prepare(`
      SELECT 
        id,
        first_name as firstName,
        last_name as lastName,
        phone,
        mobile,
        email,
        address,
        created_at as createdAt,
        updated_at as updatedAt
      FROM customers 
      WHERE id = ?
    `).get(id);

    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    return NextResponse.json(customer);
  } catch (error) {
    console.error("Error fetching customer:", error);
    return NextResponse.json({ error: "Failed to fetch customer" }, { status: 500 });
  }
}

// PUT update customer
export async function PUT(req, { params }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { firstName, lastName, phone, mobile, email, address } = body;

    if (!firstName || !mobile) {
      return NextResponse.json(
        { error: "First name and mobile are required" },
        { status: 400 }
      );
    }

    const db = getDb();
    
    db.prepare(`
      UPDATE customers 
      SET first_name = ?, last_name = ?, phone = ?, mobile = ?, email = ?, address = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(firstName, lastName || null, phone || null, mobile, email || null, address || null, id);

    const updated = db.prepare(`
      SELECT 
        id,
        first_name as firstName,
        last_name as lastName,
        phone,
        mobile,
        email,
        address,
        created_at as createdAt,
        updated_at as updatedAt
      FROM customers 
      WHERE id = ?
    `).get(id);

    if (!updated) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating customer:", error);
    return NextResponse.json({ error: "Failed to update customer" }, { status: 500 });
  }
}

// DELETE customer
export async function DELETE(req, { params }) {
  try {
    const { id } = await params;
    const db = getDb();
    
    const result = db.prepare("DELETE FROM customers WHERE id = ?").run(id);

    if (result.changes === 0) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Customer deleted successfully" });
  } catch (error) {
    console.error("Error deleting customer:", error);
    return NextResponse.json({ error: "Failed to delete customer" }, { status: 500 });
  }
}
