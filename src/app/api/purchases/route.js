import { NextResponse } from "next/server";
import getDb from "@/lib/db";

// GET all purchases
export async function GET() {
  try {
    const db = getDb();
    const purchases = db.prepare(`
      SELECT 
        p.id,
        p.vendor_id as vendorId,
        v.name as vendorName,
        p.invoice_number as invoiceNumber,
        p.date,
        p.subtotal,
        p.discount,
        p.tax,
        p.total,
        p.paid,
        p.balance,
        p.payment_method as paymentMethod,
        p.status,
        p.remarks,
        p.created_at as createdAt,
        p.updated_at as updatedAt
      FROM purchases p
      LEFT JOIN vendors v ON p.vendor_id = v.id
      ORDER BY p.created_at DESC
    `).all();
    
    return NextResponse.json(purchases);
  } catch (error) {
    console.error("Error fetching purchases:", error);
    return NextResponse.json({ error: "Failed to fetch purchases" }, { status: 500 });
  }
}

// POST create new purchase
export async function POST(req) {
  try {
    const body = await req.json();
    const { 
      vendorId, 
      invoiceNumber, 
      date, 
      items, 
      subtotal, 
      discount = 0, 
      tax = 0, 
      total, 
      paid = 0, 
      paymentMethod,
      remarks 
    } = body;

    if (!vendorId) {
      return NextResponse.json(
        { error: "Vendor is required" },
        { status: 400 }
      );
    }

    const db = getDb();
    
    // Calculate balance
    const balance = parseFloat(total) - parseFloat(paid);
    const status = balance <= 0 ? 'paid' : (paid > 0 ? 'partial' : 'pending');

    // Insert purchase
    const result = db.prepare(`
      INSERT INTO purchases (vendor_id, invoice_number, date, subtotal, discount, tax, total, paid, balance, payment_method, status, remarks)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      vendorId,
      invoiceNumber || null,
      date || new Date().toISOString().split('T')[0],
      parseFloat(subtotal) || 0,
      parseFloat(discount) || 0,
      parseFloat(tax) || 0,
      parseFloat(total) || 0,
      parseFloat(paid) || 0,
      balance,
      paymentMethod || null,
      status,
      remarks || null
    );

    const purchaseId = result.lastInsertRowid;

    // Insert purchase items if provided
    if (items && Array.isArray(items) && items.length > 0) {
      const insertItem = db.prepare(`
        INSERT INTO purchase_items (purchase_id, item_type, item_id, name, quantity, cost, total)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      for (const item of items) {
        insertItem.run(
          purchaseId,
          item.type || 'frame',
          item.itemId || null,
          item.name,
          parseInt(item.quantity) || 1,
          parseFloat(item.cost) || 0,
          parseFloat(item.total) || (parseFloat(item.cost) * parseInt(item.quantity))
        );

        // Update stock for frames or lenses
        if (item.type === 'frame' && item.itemId) {
          db.prepare("UPDATE frames SET stock = stock + ? WHERE id = ?")
            .run(parseInt(item.quantity) || 1, item.itemId);
        } else if (item.type === 'lens' && item.itemId) {
          db.prepare("UPDATE lenses SET stock = stock + ? WHERE id = ?")
            .run(parseInt(item.quantity) || 1, item.itemId);
        }
      }
    }

    // Update vendor balance
    if (balance > 0) {
      db.prepare("UPDATE vendors SET balance = balance + ? WHERE id = ?")
        .run(balance, vendorId);
    }

    const newPurchase = db.prepare(`
      SELECT 
        p.id,
        p.vendor_id as vendorId,
        v.name as vendorName,
        p.invoice_number as invoiceNumber,
        p.date,
        p.subtotal,
        p.discount,
        p.tax,
        p.total,
        p.paid,
        p.balance,
        p.payment_method as paymentMethod,
        p.status,
        p.remarks,
        p.created_at as createdAt
      FROM purchases p
      LEFT JOIN vendors v ON p.vendor_id = v.id
      WHERE p.id = ?
    `).get(purchaseId);

    return NextResponse.json(newPurchase, { status: 201 });
  } catch (error) {
    console.error("Error creating purchase:", error);
    return NextResponse.json({ error: "Failed to create purchase" }, { status: 500 });
  }
}
