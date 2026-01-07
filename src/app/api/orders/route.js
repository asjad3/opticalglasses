import { NextResponse } from "next/server";
import getDb from "@/lib/db";

// GET all orders
export async function GET() {
  try {
    const db = getDb();
    const orders = db.prepare(`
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
      ORDER BY created_at DESC
    `).all();

    return NextResponse.json(orders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

// POST create new order
export async function POST(req) {
  try {
    const body = await req.json();
    const {
      customer, customerId, orderType, date, deliveryDate,
      subtotal, discount, tax, total, advance, paid, paymentMethod, notes, remarks, items, prescription
    } = body;

    // Get customer name if customerId is provided
    const db = getDb();
    let customerName = customer;

    if (customerId && !customer) {
      const customerRecord = db.prepare("SELECT name FROM customers WHERE id = ?").get(customerId);
      customerName = customerRecord?.name || 'Unknown Customer';
    }

    if (!customerName && !customerId) {
      return NextResponse.json(
        { error: "Customer is required" },
        { status: 400 }
      );
    }

    const paidAmount = paid || advance || 0;
    const balance = (total || 0) - paidAmount;

    const result = db.prepare(`
      INSERT INTO orders (customer_id, customer_name, order_type, order_date, delivery_date, 
                          subtotal, discount, tax, total, advance, balance, notes, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      customerId || null,
      customerName,
      orderType || 'Standard',
      date || new Date().toISOString().split('T')[0],
      deliveryDate || null,
      parseFloat(subtotal) || 0,
      parseFloat(discount) || 0,
      parseFloat(tax) || 0,
      parseFloat(total) || 0,
      paidAmount,
      balance,
      notes || remarks || null,
      balance <= 0 ? 'completed' : 'pending'
    );

    const orderId = result.lastInsertRowid;

    // Insert prescription if provided
    if (prescription && customerId) {
      const {
        rightSph, rightCyl, rightAxis, rightAdd, rightPrism, rightDiameter, rightBaseCurve, rightSegment, rightPupillaryDistance,
        leftSph, leftCyl, leftAxis, leftAdd, leftPrism, leftDiameter, leftBaseCurve, leftSegment, leftPupillaryDistance
      } = prescription;

      const hasPrescription = rightSph || rightCyl || leftSph || leftCyl;

      if (hasPrescription) {
        db.prepare(`
          INSERT INTO prescriptions (
            order_id, customer_id, 
            right_sph, right_cyl, right_axis, right_add, right_prism, right_diameter, right_base_curve, right_segment, right_pd,
            left_sph, left_cyl, left_axis, left_add, left_prism, left_diameter, left_base_curve, left_segment, left_pd
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          orderId,
          customerId,
          rightSph || null,
          rightCyl || null,
          rightAxis || null,
          rightAdd || null,
          rightPrism || null,
          rightDiameter || null,
          rightBaseCurve || null,
          rightSegment || null,
          rightPupillaryDistance || null,
          leftSph || null,
          leftCyl || null,
          leftAxis || null,
          leftAdd || null,
          leftPrism || null,
          leftDiameter || null,
          leftBaseCurve || null,
          leftSegment || null,
          leftPupillaryDistance || null
        );
      }
    }

    // Insert order items if provided
    if (items && Array.isArray(items)) {
      const insertItem = db.prepare(`
        INSERT INTO order_items (order_id, item_type, item_id, item_name, quantity, price, total, prescription_data)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);

      for (const item of items) {
        insertItem.run(
          orderId,
          item.type || item.itemType || 'accessory',
          item.itemId || null,
          item.name || item.itemName,
          item.quantity || 1,
          parseFloat(item.price) || 0,
          parseFloat(item.total) || (item.quantity * item.price) || 0,
          item.prescription ? JSON.stringify(item.prescription) : null
        );

        // Update stock for frames or lenses
        if ((item.type === 'frame' || item.itemType === 'frame') && item.itemId) {
          db.prepare("UPDATE frames SET stock = stock - ? WHERE id = ? AND stock >= ?")
            .run(parseInt(item.quantity) || 1, item.itemId, parseInt(item.quantity) || 1);
        } else if ((item.type === 'lens' || item.itemType === 'lens') && item.itemId) {
          db.prepare("UPDATE lenses SET stock = stock - ? WHERE id = ? AND stock >= ?")
            .run(parseInt(item.quantity) || 1, item.itemId, parseInt(item.quantity) || 1);
        }
      }
    }

    const newOrder = db.prepare(`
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
        created_at as createdAt
      FROM orders 
      WHERE id = ?
    `).get(orderId);

    return NextResponse.json(newOrder, { status: 201 });
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
