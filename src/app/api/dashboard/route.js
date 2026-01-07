import { NextResponse } from "next/server";
import getDb from "@/lib/db";

// GET dashboard statistics
export async function GET() {
  try {
    const db = getDb();
    
    // Get counts
    const customerCount = db.prepare("SELECT COUNT(*) as count FROM customers").get().count;
    const orderCount = db.prepare("SELECT COUNT(*) as count FROM orders").get().count;
    const frameCount = db.prepare("SELECT COUNT(*) as count FROM frames").get().count;
    const lensCount = db.prepare("SELECT COUNT(*) as count FROM lenses").get().count;
    const vendorCount = db.prepare("SELECT COUNT(*) as count FROM vendors").get().count;
    const brandCount = db.prepare("SELECT COUNT(*) as count FROM brands WHERE active = 1").get().count;

    // Get today's date and calculate date ranges
    const today = new Date().toISOString().split('T')[0];
    const thisMonth = new Date().toISOString().slice(0, 7);
    
    // Calculate last month
    const lastMonthDate = new Date();
    lastMonthDate.setMonth(lastMonthDate.getMonth() - 1);
    const lastMonth = lastMonthDate.toISOString().slice(0, 7);

    // Sales statistics
    const todaySales = db.prepare(`
      SELECT COALESCE(SUM(total), 0) as total, COUNT(*) as count 
      FROM orders 
      WHERE date(created_at) = date(?)
    `).get(today);

    const monthSales = db.prepare(`
      SELECT COALESCE(SUM(total), 0) as total, COUNT(*) as count 
      FROM orders 
      WHERE strftime('%Y-%m', created_at) = ?
    `).get(thisMonth);

    const lastMonthSales = db.prepare(`
      SELECT COALESCE(SUM(total), 0) as total, COUNT(*) as count 
      FROM orders 
      WHERE strftime('%Y-%m', created_at) = ?
    `).get(lastMonth);

    // Calculate growth percentage
    const salesGrowth = lastMonthSales.total > 0 
      ? ((monthSales.total - lastMonthSales.total) / lastMonthSales.total * 100).toFixed(1)
      : 0;

    // Pending payments (receivables)
    const pendingPayments = db.prepare(`
      SELECT COALESCE(SUM(balance), 0) as total, COUNT(*) as count 
      FROM orders 
      WHERE balance > 0
    `).get();

    // Stock alerts (low stock items)
    const lowStockFrames = db.prepare("SELECT COUNT(*) as count FROM frames WHERE stock < 5 AND stock > 0").get().count;
    const outOfStockFrames = db.prepare("SELECT COUNT(*) as count FROM frames WHERE stock = 0").get().count;
    const lowStockLenses = db.prepare("SELECT COUNT(*) as count FROM lenses WHERE stock < 5 AND stock > 0").get().count;
    const outOfStockLenses = db.prepare("SELECT COUNT(*) as count FROM lenses WHERE stock = 0").get().count;

    // Recent orders
    const recentOrders = db.prepare(`
      SELECT 
        o.id,
        o.customer_name as customerName,
        o.total,
        o.status,
        o.created_at as createdAt
      FROM orders o
      ORDER BY o.created_at DESC
      LIMIT 5
    `).all();

    // Monthly sales chart data (last 6 months)
    const chartData = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthKey = date.toISOString().slice(0, 7);
      const monthName = date.toLocaleDateString('en-US', { month: 'short' });
      
      const sales = db.prepare(`
        SELECT COALESCE(SUM(total), 0) as revenue, COUNT(*) as orders 
        FROM orders 
        WHERE strftime('%Y-%m', created_at) = ?
      `).get(monthKey);

      chartData.push({
        month: monthName,
        revenue: sales.revenue,
        orders: sales.orders
      });
    }

    return NextResponse.json({
      counts: {
        customers: customerCount,
        orders: orderCount,
        frames: frameCount,
        lenses: lensCount,
        vendors: vendorCount,
        brands: brandCount
      },
      sales: {
        today: todaySales.total,
        todayCount: todaySales.count,
        month: monthSales.total,
        monthCount: monthSales.count,
        growth: parseFloat(salesGrowth)
      },
      receivables: {
        total: pendingPayments.total,
        count: pendingPayments.count
      },
      stockAlerts: {
        lowStockFrames,
        outOfStockFrames,
        lowStockLenses,
        outOfStockLenses,
        total: lowStockFrames + outOfStockFrames + lowStockLenses + outOfStockLenses
      },
      recentOrders,
      chartData
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return NextResponse.json({ error: "Failed to fetch dashboard stats" }, { status: 500 });
  }
}
