"use client";

import { useState, useEffect } from "react";
import {
  Package,
  Eye,
  Glasses,
  AlertTriangle,
  Search,
  Filter,
  Download,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable } from "@/components/ui/data-table";
import { toast } from "sonner";
import NoData from "@/components/NoData";

export default function StockInHandPage() {
  const [frames, setFrames] = useState([]);
  const [lenses, setLenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch data
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [framesRes, lensesRes] = await Promise.all([
        fetch("/api/frames"),
        fetch("/api/lenses"),
      ]);

      if (framesRes.ok) {
        const data = await framesRes.json();
        setFrames(data);
      }
      if (lensesRes.ok) {
        const data = await lensesRes.json();
        setLenses(data);
      }
    } catch (error) {
      console.error("Error fetching stock data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
    toast.success("Stock data refreshed");
  };

  const getStockBadge = (stock) => {
    return <Badge variant="outline">{stock === 0 ? "Out of Stock" : stock < 5 ? "Low Stock" : "In Stock"}</Badge>;
  };

  // Frame columns
  const frameColumns = [
    {
      accessorKey: "name",
      header: "Frame Name",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Glasses className="h-4 w-4 text-muted-foreground" />
          <div>
            <div className="font-medium">{row.getValue("name")}</div>
            <div className="text-xs text-muted-foreground">
              {row.original.brand || "No brand"}
            </div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "model",
      header: "Model",
      cell: ({ row }) => row.getValue("model") || "-",
    },
    {
      accessorKey: "color",
      header: "Color",
      cell: ({ row }) => row.getValue("color") || "-",
    },
    {
      accessorKey: "material",
      header: "Material",
      cell: ({ row }) => row.getValue("material") || "-",
    },
    {
      accessorKey: "cost",
      header: "Cost",
      cell: ({ row }) => {
        const cost = parseFloat(row.getValue("cost")) || 0;
        return <span className="text-muted-foreground">PKR {cost.toLocaleString()}</span>;
      },
    },
    {
      accessorKey: "price",
      header: "Price",
      cell: ({ row }) => {
        const price = parseFloat(row.getValue("price")) || 0;
        return <span className="font-medium">PKR {price.toLocaleString()}</span>;
      },
    },
    {
      accessorKey: "stock",
      header: "Stock",
      cell: ({ row }) => {
        const stock = row.getValue("stock") || 0;
        return (
          <div className="flex items-center gap-2">
            <span className="font-medium">{stock}</span>
            {getStockBadge(stock)}
          </div>
        );
      },
    },
    {
      accessorKey: "stockValue",
      header: "Stock Value",
      cell: ({ row }) => {
        const price = parseFloat(row.original.price) || 0;
        const stock = row.original.stock || 0;
        return <span>PKR {(price * stock).toLocaleString()}</span>;
      },
    },
  ];

  // Lens columns
  const lensColumns = [
    {
      accessorKey: "name",
      header: "Lens Name",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4 text-muted-foreground" />
          <div>
            <div className="font-medium">{row.getValue("name")}</div>
            <div className="text-xs text-muted-foreground">
              {row.original.brand || "No brand"}
            </div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "type",
      header: "Type",
      cell: ({ row }) => {
        const type = row.getValue("type");
        if (!type) return "-";
        return (
          <Badge variant="secondary" className="capitalize">
            {type}
          </Badge>
        );
      },
    },
    {
      accessorKey: "material",
      header: "Material",
      cell: ({ row }) => row.getValue("material") || "-",
    },
    {
      accessorKey: "coating",
      header: "Coating",
      cell: ({ row }) => row.getValue("coating") || "-",
    },
    {
      accessorKey: "cost",
      header: "Cost",
      cell: ({ row }) => {
        const cost = parseFloat(row.getValue("cost")) || 0;
        return <span className="text-muted-foreground">PKR {cost.toLocaleString()}</span>;
      },
    },
    {
      accessorKey: "price",
      header: "Price",
      cell: ({ row }) => {
        const price = parseFloat(row.getValue("price")) || 0;
        return <span className="font-medium">PKR {price.toLocaleString()}</span>;
      },
    },
    {
      accessorKey: "stock",
      header: "Stock",
      cell: ({ row }) => {
        const stock = row.getValue("stock") || 0;
        return (
          <div className="flex items-center gap-2">
            <span className="font-medium">{stock}</span>
            {getStockBadge(stock)}
          </div>
        );
      },
    },
    {
      accessorKey: "stockValue",
      header: "Stock Value",
      cell: ({ row }) => {
        const price = parseFloat(row.original.price) || 0;
        const stock = row.original.stock || 0;
        return <span>PKR {(price * stock).toLocaleString()}</span>;
      },
    },
  ];

  // Calculate stats
  const totalFrames = frames.reduce((sum, f) => sum + (f.stock || 0), 0);
  const totalLenses = lenses.reduce((sum, l) => sum + (l.stock || 0), 0);
  const frameValue = frames.reduce(
    (sum, f) => sum + (f.price || 0) * (f.stock || 0),
    0
  );
  const lensValue = lenses.reduce(
    (sum, l) => sum + (l.price || 0) * (l.stock || 0),
    0
  );
  const lowStockItems =
    frames.filter((f) => f.stock > 0 && f.stock < 5).length +
    lenses.filter((l) => l.stock > 0 && l.stock < 5).length;
  const outOfStockItems =
    frames.filter((f) => f.stock === 0).length +
    lenses.filter((l) => l.stock === 0).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Stock In Hand</h1>
          <p className="text-sm text-muted-foreground">
            Complete inventory overview of frames and lenses
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleRefresh}
          disabled={refreshing}
          className="gap-2"
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border shadow-none">
          <CardHeader className="pb-2">
            <CardDescription>Total Frames</CardDescription>
            <CardTitle className="text-2xl font-semibold">{totalFrames}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">across {frames.length} varieties</p>
          </CardContent>
        </Card>
        <Card className="border shadow-none">
          <CardHeader className="pb-2">
            <CardDescription>Total Lenses</CardDescription>
            <CardTitle className="text-2xl font-semibold">{totalLenses}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">across {lenses.length} varieties</p>
          </CardContent>
        </Card>
        <Card className="border shadow-none">
          <CardHeader className="pb-2">
            <CardDescription>Total Stock Value</CardDescription>
            <CardTitle className="text-2xl font-semibold">PKR {(frameValue + lensValue).toLocaleString()}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">at selling price</p>
          </CardContent>
        </Card>
        <Card className="border shadow-none">
          <CardHeader className="pb-2">
            <CardDescription>Stock Alerts</CardDescription>
            <CardTitle className="text-2xl font-semibold">{lowStockItems + outOfStockItems}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">{lowStockItems} low, {outOfStockItems} out</p>
          </CardContent>
        </Card>
      </div>

      {/* Stock Tables */}
      <Tabs defaultValue="frames" className="space-y-4">
        <TabsList>
          <TabsTrigger value="frames" className="gap-2">
            <Glasses className="h-4 w-4" />
            Frames ({frames.length})
          </TabsTrigger>
          <TabsTrigger value="lenses" className="gap-2">
            <Eye className="h-4 w-4" />
            Lenses ({lenses.length})
          </TabsTrigger>
          <TabsTrigger value="alerts" className="gap-2">
            <AlertTriangle className="h-4 w-4" />
            Alerts ({lowStockItems + outOfStockItems})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="frames">
          <Card className="border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Frame Inventory</CardTitle>
              <CardDescription>
                Total value: PKR {frameValue.toLocaleString()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={frameColumns}
                data={frames}
                searchPlaceholder="Search frames..."
                loading={loading}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="lenses">
          <Card className="border shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Lens Inventory</CardTitle>
              <CardDescription>
                Total value: PKR {lensValue.toLocaleString()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={lensColumns}
                data={lenses}
                searchPlaceholder="Search lenses..."
                loading={loading}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts">
          <div className="space-y-4">
            {/* Low Stock Items */}
            <Card className="border shadow-none">
              <CardHeader>
                <CardTitle className="text-base">Low Stock Items</CardTitle>
                <CardDescription>
                  Items with stock between 1 and 4 units
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {frames
                    .filter((f) => f.stock > 0 && f.stock < 5)
                    .map((frame) => (
                      <div
                        key={`frame-${frame.id}`}
                        className="flex items-center justify-between rounded-lg border p-3"
                      >
                        <div className="flex items-center gap-3">
                          <Glasses className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <p className="font-medium">{frame.name}</p>
                            <p className="text-sm text-muted-foreground">
                              Frame • {frame.brand || "No brand"}
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline">
                          {frame.stock} left
                        </Badge>
                      </div>
                    ))}
                  {lenses
                    .filter((l) => l.stock > 0 && l.stock < 5)
                    .map((lens) => (
                      <div
                        key={`lens-${lens.id}`}
                        className="flex items-center justify-between rounded-lg border p-3"
                      >
                        <div className="flex items-center gap-3">
                          <Eye className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <p className="font-medium">{lens.name}</p>
                            <p className="text-sm text-muted-foreground">
                              Lens • {lens.brand || "No brand"}
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline">{lens.stock} left</Badge>
                      </div>
                    ))}
                  {lowStockItems === 0 && (
                    <NoData message="No low stock items" />
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Out of Stock Items */}
            <Card className="border shadow-none">
              <CardHeader>
                <CardTitle className="text-base">Out of Stock Items</CardTitle>
                <CardDescription>
                  Items with zero stock that need restocking
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {frames
                    .filter((f) => f.stock === 0)
                    .map((frame) => (
                      <div
                        key={`frame-${frame.id}`}
                        className="flex items-center justify-between rounded-lg border p-3"
                      >
                        <div className="flex items-center gap-3">
                          <Glasses className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <p className="font-medium">{frame.name}</p>
                            <p className="text-sm text-muted-foreground">
                              Frame • {frame.brand || "No brand"}
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline">Out of Stock</Badge>
                      </div>
                    ))}
                  {lenses
                    .filter((l) => l.stock === 0)
                    .map((lens) => (
                      <div
                        key={`lens-${lens.id}`}
                        className="flex items-center justify-between rounded-lg border p-3"
                      >
                        <div className="flex items-center gap-3">
                          <Eye className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <p className="font-medium">{lens.name}</p>
                            <p className="text-sm text-muted-foreground">
                              Lens • {lens.brand || "No brand"}
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline">Out of Stock</Badge>
                      </div>
                    ))}
                  {outOfStockItems === 0 && (
                    <NoData message="No out of stock items" />
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
