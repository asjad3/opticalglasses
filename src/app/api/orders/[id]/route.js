import { NextResponse } from "next/server";
import getDb from "@/lib/db";

// GET single order with items
export async function GET(req, { params }) {
  try {
    const { id } = await params;
    const db = getDb();

    const order = db.prepare(`
      SELECT 
        id,
        customer_id as customerId,
        customer_name as customer,
        order_type as orderType,
        order_date as date,
        delivery_date as deliveryDate,
        status,
        subtotal,
        discount,
        tax,
        total,
        advance,
        balance,
        notes,
        created_at as createdAt,
        updated_at as updatedAt
      FROM orders 
      WHERE id = ?
    `).get(id);

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Get order items
    const items = db.prepare(`
      SELECT 
        id,
        item_type as itemType,
        item_id as itemId,
        item_name as itemName,
        quantity,
        price,
        total,
        prescription_data as prescriptionData
      FROM order_items
      WHERE order_id = ?
    `).all(id);

    // Get prescription
    const prescription = db.prepare(`
      SELECT 
        right_sph as rightSph, right_cyl as rightCyl, right_axis as rightAxis, right_add as rightAdd,
        right_prism as rightPrism, right_diameter as rightDiameter, right_base_curve as rightBaseCurve, 
        right_segment as rightSegment, right_pd as rightPupillaryDistance,
        left_sph as leftSph, left_cyl as leftCyl, left_axis as leftAxis, left_add as leftAdd,
        left_prism as leftPrism, left_diameter as leftDiameter, left_base_curve as leftBaseCurve, 
        left_segment as leftSegment, left_pd as leftPupillaryDistance,
        remarks
      FROM prescriptions
      WHERE order_id = ?
    `).get(id);

    return NextResponse.json({ ...order, items, prescription });
  } catch (error) {
    console.error("Error fetching order:", error);
    return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 });
  }
}

// PUT update order
export async function PUT(req, { params }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const {
      customer, customerId, orderType, date, deliveryDate, status,
      subtotal, discount, tax, total, advance, notes
    } = body;

    const db = getDb();
    const balance = (total || 0) - (advance || 0);

    db.prepare(`
      UPDATE orders 
      SET customer_id = ?, customer_name = ?, order_type = ?, order_date = ?, 
          delivery_date = ?, status = ?, subtotal = ?, discount = ?, tax = ?, 
          total = ?, advance = ?, balance = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      customerId || null,
      customer,
      orderType || 'Standard',
      date,
      deliveryDate || null,
      status || 'pending',
      parseFloat(subtotal) || 0,
      parseFloat(discount) || 0,
      parseFloat(tax) || 0,
      parseFloat(total) || 0,
      parseFloat(advance) || 0,
      balance,
      notes || null,
      id
    );

    const updated = db.prepare(`
      SELECT 
        id,
        customer_name as customer,
        order_type as orderType,
        order_date as date,
        delivery_date as deliveryDate,
        status,
        subtotal,
        discount,
        tax,
        total,
        advance,
        balance,
        notes,
        created_at as createdAt,
        updated_at as updatedAt
      FROM orders 
      WHERE id = ?
    `).get(id);

    if (!updated) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating order:", error);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}

// DELETE order
export async function DELETE(req, { params }) {
  try {
    const { id } = await params;
    const db = getDb();

    // Delete order items first (cascade should handle this but being explicit)
    db.prepare("DELETE FROM order_items WHERE order_id = ?").run(id);
    const result = db.prepare("DELETE FROM orders WHERE id = ?").run(id);

    if (result.changes === 0) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Order deleted successfully" });
  } catch (error) {
    console.error("Error deleting order:", error);
    return NextResponse.json({ error: "Failed to delete order" }, { status: 500 });
  }
}
