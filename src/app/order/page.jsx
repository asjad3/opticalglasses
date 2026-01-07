"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Plus,
  RefreshCw,
  MoreHorizontal,
  Eye,
  Trash2,
  ShoppingCart,
  DollarSign,
  Users,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Package,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { toast } from "sonner";

export default function OrderPage() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/orders");
      if (response.ok) {
        const data = await response.json();
        setOrders(data);
      } else {
        const stored = localStorage.getItem("orders");
        if (stored) setOrders(JSON.parse(stored));
      }
    } catch (error) {
      const stored = localStorage.getItem("orders");
      if (stored) setOrders(JSON.parse(stored));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (order) => {
    setSelectedOrder(order);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (!selectedOrder) return;
    const updated = orders.filter((o) => o.id !== selectedOrder.id);
    setOrders(updated);
    localStorage.setItem("orders", JSON.stringify(updated));
    toast.success("Order deleted successfully");
    setDeleteDialogOpen(false);
    setSelectedOrder(null);
  };

  const loadDemoData = () => {
    const demoOrders = [
      {
        id: 1,
        customer: "John Smith",
        orderType: "Standard",
        date: "2025-01-05",
        deliveryDate: "2025-01-10",
        total: 299.99,
        status: "completed",
      },
      {
        id: 2,
        customer: "Sarah Johnson",
        orderType: "Express",
        date: "2025-01-04",
        deliveryDate: "2025-01-06",
        total: 149.50,
        status: "pending",
      },
      {
        id: 3,
        customer: "Mike Davis",
        orderType: "Premium",
        date: "2025-01-03",
        deliveryDate: "2025-01-08",
        total: 599.99,
        status: "processing",
      },
      {
        id: 4,
        customer: "Emily Brown",
        orderType: "Standard",
        date: "2025-01-02",
        deliveryDate: "2025-01-07",
        total: 225.00,
        status: "completed",
      },
    ];
    setOrders(demoOrders);
    localStorage.setItem("orders", JSON.stringify(demoOrders));
    toast.success("Demo data loaded");
  };

  const clearAllOrders = () => {
    if (!confirm("Are you sure you want to clear all orders?")) return;
    setOrders([]);
    localStorage.removeItem("orders");
    toast.success("All orders cleared");
  };

  const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
  const completedOrders = orders.filter((o) => o.status === "completed").length;
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const uniqueCustomers = new Set(orders.map((o) => o.customer)).size;

  const getStatusBadge = (status) => {
    const statusConfig = {
      completed: { icon: CheckCircle2 },
      pending: { icon: Clock },
      processing: { icon: Package },
      cancelled: { icon: XCircle },
    };
    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;
    return (
      <Badge variant="outline" className="font-normal">
        <Icon className="mr-1 h-3 w-3" />
        {status ? status.charAt(0).toUpperCase() + status.slice(1) : "Pending"}
      </Badge>
    );
  };

  const columns = [
    {
      accessorKey: "id",
      header: "Order #",
      cell: ({ row }) => (
        <span className="font-mono text-sm font-medium">
          #{String(row.original.id).padStart(4, "0")}
        </span>
      ),
    },
    {
      accessorKey: "customer",
      header: "Customer",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-sm font-medium text-primary">
              {row.original.customer?.charAt(0)?.toUpperCase() || "?"}
            </span>
          </div>
          <span className="font-medium">{row.original.customer || "N/A"}</span>
        </div>
      ),
    },
    {
      accessorKey: "orderType",
      header: "Type",
      cell: ({ row }) => (
        <Badge variant="outline">{row.original.orderType || "Standard"}</Badge>
      ),
    },
    {
      accessorKey: "date",
      header: "Order Date",
      cell: ({ row }) => (
        <div className="flex items-center gap-2 text-sm">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          {row.original.date || row.original.orderDate || "N/A"}
        </div>
      ),
    },
    {
      accessorKey: "deliveryDate",
      header: "Delivery Date",
      cell: ({ row }) => (
        <div className="flex items-center gap-2 text-sm">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          {row.original.deliveryDate || "N/A"}
        </div>
      ),
    },
    {
      accessorKey: "total",
      header: "Total",
      cell: ({ row }) => (
        <span className="font-medium">
          PKR {(row.original.total || 0).toLocaleString()}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => getStatusBadge(row.original.status),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={`/order/${row.original.id}`}>
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleDelete(row.original)}
              className="text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
          <p className="text-sm text-muted-foreground">
            Manage and track customer orders
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadOrders}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button size="sm" asChild>
            <Link href="/order/new">
              <Plus className="mr-2 h-4 w-4" />
              New Order
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Orders
            </CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{orders.length}</div>
          </CardContent>
        </Card>
        <Card className="border shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Revenue
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">
              PKR {totalRevenue.toLocaleString()}
            </div>
          </CardContent>
        </Card>
        <Card className="border shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Completed
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{completedOrders}</div>
          </CardContent>
        </Card>
        <Card className="border shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{pendingOrders}</div>
          </CardContent>
        </Card>
      </div>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle>Order List</CardTitle>
          <CardDescription>
            A list of all orders in your store
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={orders}
            searchPlaceholder="Search orders..."
            isLoading={isLoading}
            emptyMessage="No orders found. Create your first order to get started."
          />
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Order</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete order{" "}
              <span className="font-semibold">
                #{selectedOrder?.id}
              </span>
              ? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
