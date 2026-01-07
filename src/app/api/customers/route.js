import { NextResponse } from "next/server";
import getDb from "@/lib/db";

// GET all customers
export async function GET() {
  try {
    const db = getDb();
    const customers = db.prepare(`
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
      ORDER BY created_at DESC
    `).all();
    
    return NextResponse.json(customers);
  } catch (error) {
    console.error("Error fetching customers:", error);
    return NextResponse.json({ error: "Failed to fetch customers" }, { status: 500 });
  }
}

// POST create new customer
export async function POST(req) {
  try {
    const body = await req.json();
    const { firstName, lastName, phone, mobile, email, address } = body;

    if (!firstName || !mobile) {
      return NextResponse.json(
        { error: "First name and mobile are required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const result = db.prepare(`
      INSERT INTO customers (first_name, last_name, phone, mobile, email, address)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(firstName, lastName || null, phone || null, mobile, email || null, address || null);

    const newCustomer = db.prepare(`
      SELECT 
        id,
        first_name as firstName,
        last_name as lastName,
        phone,
        mobile,
        email,
        address,
        created_at as createdAt
      FROM customers 
      WHERE id = ?
    `).get(result.lastInsertRowid);

    return NextResponse.json(newCustomer, { status: 201 });
  } catch (error) {
    console.error("Error creating customer:", error);
    return NextResponse.json({ error: "Failed to create customer" }, { status: 500 });
  }
}
