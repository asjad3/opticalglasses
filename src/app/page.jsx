"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShoppingCart,
  DollarSign,
  Users,
  Package,
  ArrowRight,
  ArrowUpRight,
  Plus,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import { StatsCard, StatsCardSkeleton } from "@/components/ui/stats-card";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import NoData from "@/components/NoData";

export default function Dashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalSales: 0,
    totalCustomers: 0,
    totalRevenue: 0,
  });
  const [chartData, setChartData] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const dashboardRes = await fetch("/api/dashboard");

      if (dashboardRes.ok) {
        const data = await dashboardRes.json();

        setStats({
          totalOrders: data.counts?.orders || 0,
          totalSales: data.sales?.month || 0,
          totalCustomers: data.counts?.customers || 0,
          totalRevenue: data.sales?.month || 0,
        });

        setChartData(data.chartData || []);
        setRecentOrders(data.recentOrders || []);
      }
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between opacity-0 animate-fade-in" style={{ animationDelay: '0ms', animationFillMode: 'forwards' }}>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Overview of your optical store
          </p>
        </div>
        <Button asChild size="sm">
          <Link href="/order/new">
            <Plus className="mr-2 h-4 w-4" />
            New Order
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading ? (
          <>
            <StatsCardSkeleton />
            <StatsCardSkeleton />
            <StatsCardSkeleton />
            <StatsCardSkeleton />
          </>
        ) : (
          <>
            <StatsCard
              title="Orders"
              value={stats.totalOrders}
              icon={ShoppingCart}
              animationDelay={100}
            />
            <StatsCard
              title="Customers"
              value={stats.totalCustomers}
              icon={Users}
              animationDelay={150}
            />
            <StatsCard
              title="Revenue"
              value={`PKR ${stats.totalRevenue.toLocaleString()}`}
              icon={DollarSign}
              animationDelay={200}
            />
            <StatsCard
              title="Products"
              value={stats.totalSales}
              icon={Package}
              animationDelay={250}
            />
          </>
        )}
      </div>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Chart */}
        <Card className="lg:col-span-3 border-0 shadow-none bg-muted/40 opacity-0 animate-slide-up" style={{ animationDelay: '300ms', animationFillMode: 'forwards' }}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[280px] w-full" />
            ) : (
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="revenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="currentColor" stopOpacity={0.15} />
                        <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                      dy={10}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                      tickFormatter={(v) => `PKR ${v}`}
                      dx={-10}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px',
                        fontSize: '12px',
                      }}
                      formatter={(value) => [`PKR ${value}`, 'Revenue']}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      fill="url(#revenue)"
                      className="text-foreground"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card className="lg:col-span-2 border-0 shadow-none bg-muted/40 opacity-0 animate-slide-up" style={{ animationDelay: '350ms', animationFillMode: 'forwards' }}>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium">Recent Orders</CardTitle>
            <Button variant="ghost" size="sm" className="h-auto p-0 text-xs text-muted-foreground" asChild>
              <Link href="/order">
                View all <ArrowRight className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : recentOrders.length > 0 ? (
              <div className="space-y-1">
                {recentOrders.map((order, index) => (
                  <div
                    key={order.id || index}
                    className="flex items-center justify-between py-3 border-b border-border/50 last:border-0"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {order.customerName || order.customer || "Customer"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "—"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        PKR {(order.total || 0).toLocaleString()}
                      </p>
                      <p className={`text-xs ${order.status === 'completed' ? 'text-emerald-600' : 'text-muted-foreground'}`}>
                        {order.status || "pending"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <NoData message="No orders yet" />
                <Button variant="link" size="sm" asChild className="mt-1 h-auto p-0">
                  <Link href="/order/new">Create order</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Links */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { href: "/order/new", label: "New Order", icon: ShoppingCart },
          { href: "/customer", label: "Customers", icon: Users },
          { href: "/frame", label: "Frames", icon: Package },
          { href: "/analytics", label: "Analytics", icon: ArrowUpRight },
        ].map((item, index) => (
          <Link
            key={item.href}
            href={item.href}
            className="group flex items-center justify-between p-4 rounded-lg bg-muted/40 hover:bg-accent hover:shadow-sm transition-all duration-300 opacity-0 animate-slide-up"
            style={{ animationDelay: `${400 + index * 50}ms`, animationFillMode: 'forwards' }}
          >
            <div className="flex items-center gap-3">
              <item.icon className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors duration-300" />
              <span className="text-sm font-medium">{item.label}</span>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-primary transition-all duration-300" />
          </Link>
        ))}
      </div>
    </div>
  );
}
