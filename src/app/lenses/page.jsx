"use client";

import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  Package,
  DollarSign,
  Layers,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { toast } from "sonner";

export default function LensesPage() {
  const [lenses, setLenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedLens, setSelectedLens] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    brand: "",
    name: "",
    type: "",
    material: "",
    coating: "",
    cost: "",
    price: "",
    stock: "",
    remarks: "",
    active: true,
  });

  // Fetch lenses
  useEffect(() => {
    fetchLenses();
  }, []);

  const fetchLenses = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/lenses");
      if (res.ok) {
        const data = await res.json();
        setLenses(data);
      } else {
        // Fallback to empty array
        setLenses([]);
      }
    } catch (error) {
      console.error("Error fetching lenses:", error);
      setLenses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const url = isEditing ? `/api/lenses/${selectedLens.id}` : "/api/lenses";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        toast.success(isEditing ? "Lens updated successfully" : "Lens added successfully");
        fetchLenses();
        resetForm();
        setSheetOpen(false);
      } else {
        const error = await res.json();
        toast.error(error.error || "Operation failed");
      }
    } catch (error) {
      console.error("Error saving lens:", error);
      toast.error("Failed to save lens");
    }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/lenses/${selectedLens.id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        toast.success("Lens deleted successfully");
        fetchLenses();
        setDeleteDialogOpen(false);
        setSelectedLens(null);
      } else {
        const error = await res.json();
        toast.error(error.error || "Failed to delete lens");
      }
    } catch (error) {
      console.error("Error deleting lens:", error);
      toast.error("Failed to delete lens");
    }
  };

  const handleEdit = (lens) => {
    setSelectedLens(lens);
    setFormData({
      brand: lens.brand || "",
      name: lens.name || "",
      type: lens.type || "",
      material: lens.material || "",
      coating: lens.coating || "",
      cost: lens.cost?.toString() || "",
      price: lens.price?.toString() || "",
      stock: lens.stock?.toString() || "",
      remarks: lens.remarks || "",
      active: lens.active === 1 || lens.active === true,
    });
    setIsEditing(true);
    setSheetOpen(true);
  };

  const resetForm = () => {
    setFormData({
      brand: "",
      name: "",
      type: "",
      material: "",
      coating: "",
      cost: "",
      price: "",
      stock: "",
      remarks: "",
      active: true,
    });
    setSelectedLens(null);
    setIsEditing(false);
  };

  // Table columns
  const columns = [
    {
      accessorKey: "name",
      header: "Lens Name",
      cell: ({ row }) => (
        <div className="font-medium">{row.getValue("name")}</div>
      ),
    },
    {
      accessorKey: "brand",
      header: "Brand",
      cell: ({ row }) => row.getValue("brand") || "-",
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
        const cost = parseFloat(row.getValue("cost"));
        return <span className="text-muted-foreground">PKR {cost.toLocaleString()}</span>;
      },
    },
    {
      accessorKey: "price",
      header: "Price",
      cell: ({ row }) => {
        const price = parseFloat(row.getValue("price"));
        return <span className="font-medium">PKR {price.toLocaleString()}</span>;
      },
    },
    {
      accessorKey: "stock",
      header: "Stock",
      cell: ({ row }) => {
        const stock = row.getValue("stock");
        let variant = "default";
        if (stock === 0) variant = "destructive";
        else if (stock < 5) variant = "secondary";
        return (
          <Badge variant={variant}>
            {stock} pcs
          </Badge>
        );
      },
    },
    {
      accessorKey: "active",
      header: "Status",
      cell: ({ row }) => {
        const active = row.getValue("active");
        return (
          <Badge variant={active ? "default" : "secondary"}>
            {active ? "Active" : "Inactive"}
          </Badge>
        );
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const lens = row.original;
        return (
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleEdit(lens)}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setSelectedLens(lens);
                setDeleteDialogOpen(true);
              }}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        );
      },
    },
  ];

  // Calculate stats
  const totalLenses = lenses.length;
  const activeLenses = lenses.filter((l) => l.active).length;
  const totalStock = lenses.reduce((sum, l) => sum + (l.stock || 0), 0);
  const totalValue = lenses.reduce((sum, l) => sum + ((l.price || 0) * (l.stock || 0)), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Lenses</h1>
          <p className="text-sm text-muted-foreground">
            Manage your lens inventory
          </p>
        </div>
        <Sheet open={sheetOpen} onOpenChange={(open) => {
          setSheetOpen(open);
          if (!open) resetForm();
        }}>
          <SheetTrigger asChild>
            <Button size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Add Lens
            </Button>
          </SheetTrigger>
          <SheetContent className="sm:max-w-lg overflow-y-auto">
            <SheetHeader>
              <SheetTitle>{isEditing ? "Edit Lens" : "Add New Lens"}</SheetTitle>
              <SheetDescription>
                {isEditing
                  ? "Update lens details"
                  : "Add a new lens to your inventory"}
              </SheetDescription>
            </SheetHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-6 px-10 pb-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-2">
                  <Label htmlFor="name">Lens Name *</Label>
                  <Input
                    id="name"
                    placeholder="Enter lens name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="brand">Brand</Label>
                  <Input
                    id="brand"
                    placeholder="Brand name"
                    value={formData.brand}
                    onChange={(e) =>
                      setFormData({ ...formData, brand: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="type">Type</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) =>
                      setFormData({ ...formData, type: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="single-vision">Single Vision</SelectItem>
                      <SelectItem value="bifocal">Bifocal</SelectItem>
                      <SelectItem value="progressive">Progressive</SelectItem>
                      <SelectItem value="reading">Reading</SelectItem>
                      <SelectItem value="computer">Computer</SelectItem>
                      <SelectItem value="sunglasses">Sunglasses</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="material">Material</Label>
                  <Select
                    value={formData.material}
                    onValueChange={(value) =>
                      setFormData({ ...formData, material: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select material" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="glass">Glass</SelectItem>
                      <SelectItem value="plastic">Plastic (CR-39)</SelectItem>
                      <SelectItem value="polycarbonate">Polycarbonate</SelectItem>
                      <SelectItem value="trivex">Trivex</SelectItem>
                      <SelectItem value="high-index">High Index</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="coating">Coating</Label>
                  <Select
                    value={formData.coating}
                    onValueChange={(value) =>
                      setFormData({ ...formData, coating: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select coating" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="anti-reflective">Anti-Reflective</SelectItem>
                      <SelectItem value="blue-cut">Blue Cut</SelectItem>
                      <SelectItem value="photochromic">Photochromic</SelectItem>
                      <SelectItem value="scratch-resistant">Scratch Resistant</SelectItem>
                      <SelectItem value="uv-protection">UV Protection</SelectItem>
                      <SelectItem value="hydrophobic">Hydrophobic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cost">Cost Price (PKR)</Label>
                  <Input
                    id="cost"
                    type="number"
                    placeholder="0.00"
                    value={formData.cost}
                    onChange={(e) =>
                      setFormData({ ...formData, cost: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="price">Selling Price (PKR)</Label>
                  <Input
                    id="price"
                    type="number"
                    placeholder="0.00"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="stock">Stock Quantity</Label>
                  <Input
                    id="stock"
                    type="number"
                    placeholder="0"
                    value={formData.stock}
                    onChange={(e) =>
                      setFormData({ ...formData, stock: e.target.value })
                    }
                  />
                </div>

                <div className="flex items-center space-x-2 pt-6">
                  <Switch
                    id="active"
                    checked={formData.active}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, active: checked })
                    }
                  />
                  <Label htmlFor="active">Active</Label>
                </div>

                <div className="col-span-2 space-y-2">
                  <Label htmlFor="remarks">Remarks</Label>
                  <Textarea
                    id="remarks"
                    placeholder="Additional notes..."
                    value={formData.remarks}
                    onChange={(e) =>
                      setFormData({ ...formData, remarks: e.target.value })
                    }
                  />
                </div>
              </div>

              <SheetFooter>
                <Button type="submit" className="w-full">
                  {isEditing ? "Update Lens" : "Add Lens"}
                </Button>
              </SheetFooter>
            </form>
          </SheetContent>
        </Sheet>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Lenses
            </CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{totalLenses}</div>
          </CardContent>
        </Card>
        <Card className="border shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Lenses
            </CardTitle>
            <Layers className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{activeLenses}</div>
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
            <div className="text-2xl font-semibold">PKR {totalValue.toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={lenses}
        searchPlaceholder="Search lenses..."
        loading={loading}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Lens</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{selectedLens?.name}&quot;? This
              action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
