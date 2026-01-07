"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Plus,
  RefreshCw,
  MoreHorizontal,
  Pencil,
  Trash2,
  Glasses,
  Package,
  DollarSign,
  Barcode,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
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
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

const initialFormState = {
  brand: "",
  model: "",
  size: "",
  color: "",
  cost: "",
  price: "",
  barcode: "",
  stock: "",
  openingBalance: "",
  remarks: "",
  active: true,
};

export default function FramesPage() {
  const [frames, setFrames] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedFrame, setSelectedFrame] = useState(null);
  const [form, setForm] = useState(initialFormState);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    loadFrames();
  }, []);

  const loadFrames = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/frames");
      if (response.ok) {
        const data = await response.json();
        setFrames(data);
      } else {
        const stored = localStorage.getItem("frames");
        if (stored) setFrames(JSON.parse(stored));
      }
    } catch (error) {
      const stored = localStorage.getItem("frames");
      if (stored) setFrames(JSON.parse(stored));
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.brand.trim()) {
      toast.error("Please fill in required fields");
      return;
    }

    try {
      if (isEditing && selectedFrame) {
        const updated = frames.map((f) =>
          f.id === selectedFrame.id ? { ...f, ...form } : f
        );
        setFrames(updated);
        localStorage.setItem("frames", JSON.stringify(updated));
        toast.success("Frame updated successfully");
      } else {
        const newFrame = {
          id: Date.now(),
          ...form,
          createdAt: new Date().toISOString(),
        };
        const updated = [newFrame, ...frames];
        setFrames(updated);
        localStorage.setItem("frames", JSON.stringify(updated));
        toast.success("Frame added successfully");
      }
      resetForm();
      setSheetOpen(false);
    } catch (error) {
      toast.error("Something went wrong");
    }
  };

  const handleEdit = (frame) => {
    setSelectedFrame(frame);
    setForm({
      brand: frame.brand || "",
      model: frame.model || "",
      size: frame.size || "",
      color: frame.color || "",
      cost: frame.cost || "",
      price: frame.price || "",
      barcode: frame.barcode || "",
      stock: frame.stock || "",
      openingBalance: frame.openingBalance || "",
      remarks: frame.remarks || "",
      active: frame.active ?? true,
    });
    setIsEditing(true);
    setSheetOpen(true);
  };

  const handleDelete = (frame) => {
    setSelectedFrame(frame);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedFrame) return;

    try {
      const res = await fetch(`/api/frames/${selectedFrame.id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setFrames((prev) => prev.filter((f) => f.id !== selectedFrame.id));
        toast.success("Frame deleted successfully");
        setDeleteDialogOpen(false);
        setSelectedFrame(null);
      } else {
        const data = await res.json();
        toast.error(data.error || "Failed to delete frame");
      }
    } catch (error) {
      console.error("Error deleting frame:", error);
      toast.error("Failed to delete frame");
    }
  };

  const toggleActive = (frame) => {
    const updated = frames.map((f) =>
      f.id === frame.id ? { ...f, active: !f.active } : f
    );
    setFrames(updated);
    localStorage.setItem("frames", JSON.stringify(updated));
    toast.success(`Frame ${frame.active ? "deactivated" : "activated"}`);
  };

  const resetForm = () => {
    setForm(initialFormState);
    setIsEditing(false);
    setSelectedFrame(null);
  };

  const openNewSheet = () => {
    resetForm();
    setSheetOpen(true);
  };

  const totalStock = frames.reduce((sum, f) => sum + (parseInt(f.stock) || 0), 0);
  const totalValue = frames.reduce((sum, f) => sum + ((parseFloat(f.cost) || 0) * (parseInt(f.stock) || 0)), 0);
  const activeFrames = frames.filter((f) => f.active).length;

  const columns = [
    {
      accessorKey: "brand",
      header: "Brand",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center">
            <Glasses className="h-4 w-4 text-muted-foreground" />
          </div>
          <span className="font-medium">{row.original.brand}</span>
        </div>
      ),
    },
    {
      accessorKey: "model",
      header: "Model",
    },
    {
      accessorKey: "size",
      header: "Size",
      cell: ({ row }) => <Badge variant="outline">{row.original.size || "-"}</Badge>,
    },
    {
      accessorKey: "color",
      header: "Color",
    },
    {
      accessorKey: "cost",
      header: "Cost",
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          PKR {parseFloat(row.original.cost || 0).toLocaleString()}
        </span>
      ),
    },
    {
      accessorKey: "price",
      header: "Price",
      cell: ({ row }) => (
        <span className="font-medium">
          PKR {parseFloat(row.original.price || 0).toLocaleString()}
        </span>
      ),
    },
    {
      accessorKey: "stock",
      header: "Stock",
      cell: ({ row }) => {
        const stock = parseInt(row.original.stock) || 0;
        return (
          <Badge variant="outline">
            {stock} pcs
          </Badge>
        );
      },
    },
    {
      accessorKey: "active",
      header: "Status",
      cell: ({ row }) => (
        <Switch
          checked={row.original.active}
          onCheckedChange={() => toggleActive(row.original)}
        />
      ),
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
            <DropdownMenuItem onClick={() => handleEdit(row.original)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit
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
          <h1 className="text-2xl font-semibold tracking-tight">Frames</h1>
          <p className="text-sm text-muted-foreground">
            Manage your frame inventory
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadFrames}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button size="sm" onClick={openNewSheet}>
            <Plus className="mr-2 h-4 w-4" />
            Add Frame
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Frames
            </CardTitle>
            <Glasses className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{frames.length}</div>
            <p className="text-xs text-muted-foreground">{activeFrames} active</p>
          </CardContent>
        </Card>
        <Card className="border shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Stock
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{totalStock}</div>
            <p className="text-xs text-muted-foreground">pieces in inventory</p>
          </CardContent>
        </Card>
        <Card className="border shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Stock Value
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">
              PKR {totalValue.toLocaleString()}
            </div>
          </CardContent>
        </Card>
        <Card className="border shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Low Stock
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">
              {frames.filter((f) => (parseInt(f.stock) || 0) <= 5).length}
            </div>
            <p className="text-xs text-muted-foreground">items need restock</p>
          </CardContent>
        </Card>
      </div>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle>Frame List</CardTitle>
          <CardDescription>
            A list of all frames in your inventory
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={frames}
            searchPlaceholder="Search frames..."
            isLoading={isLoading}
            emptyMessage="No frames found. Add your first frame to get started."
          />
        </CardContent>
      </Card>

      {/* Add/Edit Sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {isEditing ? "Edit Frame" : "Add New Frame"}
            </SheetTitle>
            <SheetDescription>
              {isEditing
                ? "Update the frame information below"
                : "Fill in the details to add a new frame"}
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-6 px-10 pb-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="brand">
                  Brand <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="brand"
                  name="brand"
                  value={form.brand}
                  onChange={handleChange}
                  placeholder="Brand name"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="model">Model</Label>
                <Input
                  id="model"
                  name="model"
                  value={form.model}
                  onChange={handleChange}
                  placeholder="Model number"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="size">Size</Label>
                <Input
                  id="size"
                  name="size"
                  value={form.size}
                  onChange={handleChange}
                  placeholder="e.g., 52"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="color">Color</Label>
                <Input
                  id="color"
                  name="color"
                  value={form.color}
                  onChange={handleChange}
                  placeholder="e.g., Black"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cost">Cost Price</Label>
                <Input
                  id="cost"
                  name="cost"
                  type="number"
                  step="0.01"
                  value={form.cost}
                  onChange={handleChange}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Selling Price</Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="0.00"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="barcode">Barcode</Label>
              <Input
                id="barcode"
                name="barcode"
                value={form.barcode}
                onChange={handleChange}
                placeholder="Enter barcode"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="stock">Current Stock</Label>
                <Input
                  id="stock"
                  name="stock"
                  type="number"
                  value={form.stock}
                  onChange={handleChange}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="openingBalance">Opening Balance</Label>
                <Input
                  id="openingBalance"
                  name="openingBalance"
                  type="number"
                  value={form.openingBalance}
                  onChange={handleChange}
                  placeholder="0"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="remarks">Remarks</Label>
              <Textarea
                id="remarks"
                name="remarks"
                value={form.remarks}
                onChange={handleChange}
                placeholder="Any additional notes"
                rows={2}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="active">Active Status</Label>
              <Switch
                id="active"
                checked={form.active}
                onCheckedChange={(checked) =>
                  setForm((prev) => ({ ...prev, active: checked }))
                }
              />
            </div>
            <SheetFooter className="gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSheetOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">
                {isEditing ? "Update" : "Add Frame"}
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Frame</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold">
                {selectedFrame?.brand} {selectedFrame?.model}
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
