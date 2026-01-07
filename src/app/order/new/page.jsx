"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Trash2,
  User,
  Glasses,
  Eye,
  Receipt,
  Save,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import NoData from "@/components/NoData";

export default function NewOrderPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState([]);
  const [frames, setFrames] = useState([]);
  const [lenses, setLenses] = useState([]);
  const [saving, setSaving] = useState(false);
  const [customerOpen, setCustomerOpen] = useState(false);

  const [formData, setFormData] = useState({
    customerId: "",
    customerName: "",
    date: new Date().toISOString().split("T")[0],
    items: [],
    prescription: {
      rightSph: "",
      rightCyl: "",
      rightAxis: "",
      rightAdd: "",
      rightDiameter: "",
      rightBaseCurve: "",
      rightSegment: "",
      rightPupillaryDistance: "",
      rightPrism: "",
      leftSph: "",
      leftCyl: "",
      leftAxis: "",
      leftAdd: "",
      leftDiameter: "",
      leftBaseCurve: "",
      leftSegment: "",
      leftPupillaryDistance: "",
      leftPrism: "",
    },
    subtotal: 0,
    discount: 0,
    tax: 0,
    total: 0,
    paid: 0,
    paymentMethod: "",
    remarks: "",
  });

  // Fetch data
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [customersRes, framesRes, lensesRes] = await Promise.all([
        fetch("/api/customers"),
        fetch("/api/frames"),
        fetch("/api/lenses"),
      ]);

      if (customersRes.ok) {
        const data = await customersRes.json();
        setCustomers(data);
      }
      if (framesRes.ok) {
        const data = await framesRes.json();
        setFrames(data);
      }
      if (lensesRes.ok) {
        const data = await lensesRes.json();
        setLenses(data);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  // Recalculate totals when items change
  useEffect(() => {
    const subtotal = formData.items.reduce(
      (sum, item) => sum + (item.price * item.quantity),
      0
    );
    const discount = parseFloat(formData.discount) || 0;
    const taxRate = 0; // Can be made configurable
    const tax = (subtotal - discount) * (taxRate / 100);
    const total = subtotal - discount + tax;

    setFormData((prev) => ({
      ...prev,
      subtotal,
      tax,
      total,
    }));
  }, [formData.items, formData.discount]);

  const handleAddItem = (type) => {
    setFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: Date.now(),
          type,
          itemId: "",
          name: "",
          price: 0,
          quantity: 1,
        },
      ],
    }));
  };

  const handleRemoveItem = (itemId) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== itemId),
    }));
  };

  const handleItemChange = (itemId, field, value) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id === itemId) {
          if (field === "itemId") {
            // Find the selected item and set price/name
            const source = item.type === "frame" ? frames : lenses;
            const selectedItem = source.find((i) => i.id.toString() === value);
            return {
              ...item,
              itemId: value,
              name: selectedItem?.name || "",
              price: selectedItem?.price || 0,
            };
          }
          return { ...item, [field]: value };
        }
        return item;
      }),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.customerId) {
      toast.error("Please select a customer");
      return;
    }

    if (formData.items.length === 0) {
      toast.error("Please add at least one item");
      return;
    }

    try {
      setSaving(true);

      const orderData = {
        customerId: formData.customerId,
        date: formData.date,
        items: formData.items.map((item) => ({
          type: item.type,
          itemId: item.itemId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
        prescription: formData.prescription,
        subtotal: formData.subtotal,
        discount: formData.discount,
        tax: formData.tax,
        total: formData.total,
        paid: formData.paid,
        paymentMethod: formData.paymentMethod,
        remarks: formData.remarks,
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });

      if (res.ok) {
        toast.success("Order created successfully");
        router.push("/order");
      } else {
        const error = await res.json();
        toast.error(error.error || "Failed to create order");
      }
    } catch (error) {
      console.error("Error creating order:", error);
      toast.error("Failed to create order");
    } finally {
      setSaving(false);
    }
  };

  const selectedCustomer = customers.find(
    (c) => c.id.toString() === formData.customerId
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold">New Order</h1>
          <p className="text-sm text-muted-foreground">Create a new sales order</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column - Customer & Items */}
          <div className="lg:col-span-2 space-y-6">
            {/* Customer Selection */}
            <Card className="border shadow-none">
              <CardHeader>
                <CardTitle className="text-base">Customer Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Select Customer *</Label>
                    <Popover open={customerOpen} onOpenChange={setCustomerOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          className="w-full justify-between"
                        >
                          {selectedCustomer
                            ? selectedCustomer.name
                            : "Search customer..."}
                          <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0" align="start">
                        <Command>
                          <CommandInput placeholder="Search customer..." />
                          <CommandList>
                            <CommandEmpty>No customer found.</CommandEmpty>
                            <CommandGroup>
                              {customers.map((customer) => (
                                <CommandItem
                                  key={customer.id}
                                  value={customer.name}
                                  onSelect={() => {
                                    setFormData((prev) => ({
                                      ...prev,
                                      customerId: customer.id.toString(),
                                      customerName: customer.name,
                                    }));
                                    setCustomerOpen(false);
                                  }}
                                >
                                  <div>
                                    <p>{customer.name}</p>
                                    <p className="text-xs text-muted-foreground">
                                      {customer.phone || customer.email || "No contact"}
                                    </p>
                                  </div>
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="space-y-2">
                    <Label>Order Date</Label>
                    <DatePicker
                      value={formData.date}
                      onChange={(e) =>
                        setFormData({ ...formData, date: e.target.value })
                      }
                    />
                  </div>
                </div>

                {selectedCustomer && (
                  <div className="rounded-lg border p-3 bg-muted/50">
                    <p className="font-medium">{selectedCustomer.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {selectedCustomer.phone} • {selectedCustomer.email}
                    </p>
                    {selectedCustomer.address && (
                      <p className="text-sm text-muted-foreground">
                        {selectedCustomer.address}
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Order Items */}
            <Card className="border shadow-none">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Order Items</CardTitle>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleAddItem("frame")}
                      className="gap-1"
                    >
                      <Glasses className="h-4 w-4" />
                      Add Frame
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleAddItem("lens")}
                      className="gap-1"
                    >
                      <Eye className="h-4 w-4" />
                      Add Lens
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {formData.items.length === 0 ? (
                  <div className="py-2">
                    <NoData message='No items added. Click "Add Frame" or "Add Lens" to start.' />
                  </div>
                ) : (
                  <div className="space-y-4">
                    {formData.items.map((item, index) => (
                      <div
                        key={item.id}
                        className="flex items-start gap-4 rounded-lg border p-4"
                      >
                        <div className="flex-1 grid gap-4 md:grid-cols-4">
                          <div className="space-y-2">
                            <Label className="flex items-center gap-1">
                              {item.type === "frame" ? (
                                <Glasses className="h-3 w-3" />
                              ) : (
                                <Eye className="h-3 w-3" />
                              )}
                              {item.type === "frame" ? "Frame" : "Lens"}
                            </Label>
                            <Select
                              value={item.itemId}
                              onValueChange={(value) =>
                                handleItemChange(item.id, "itemId", value)
                              }
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={`Select ${item.type}`} />
                              </SelectTrigger>
                              <SelectContent>
                                {(item.type === "frame" ? frames : lenses).map(
                                  (i) => (
                                    <SelectItem
                                      key={i.id}
                                      value={i.id.toString()}
                                    >
                                      {i.name} - PKR {i.price?.toLocaleString()}
                                      {i.stock !== undefined && (
                                        <Badge
                                          variant="secondary"
                                          className="ml-2"
                                        >
                                          {i.stock} in stock
                                        </Badge>
                                      )}
                                    </SelectItem>
                                  )
                                )}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label>Quantity</Label>
                            <Input
                              type="number"
                              min="1"
                              value={item.quantity}
                              onChange={(e) =>
                                handleItemChange(
                                  item.id,
                                  "quantity",
                                  parseInt(e.target.value) || 1
                                )
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Price (PKR)</Label>
                            <Input
                              type="number"
                              value={item.price}
                              onChange={(e) =>
                                handleItemChange(
                                  item.id,
                                  "price",
                                  parseFloat(e.target.value) || 0
                                )
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Total</Label>
                            <Input
                              value={`PKR ${(item.price * item.quantity).toLocaleString()}`}
                              readOnly
                              className="bg-muted"
                            />
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveItem(item.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Prescription */}
            <Card className="border shadow-none">
              <CardHeader>
                <CardTitle className="text-base">Prescription Details</CardTitle>
                <CardDescription>
                  Enter customer&apos;s prescription (optional)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Right Eye */}
                  <div>
                    <Label className="text-base font-medium">Right Eye (OD)</Label>
                    <div className="mt-2 grid grid-cols-4 gap-4">
                      <div className="space-y-1">
                        <Label className="text-xs">SPH</Label>
                        <Input
                          placeholder="0.00"
                          value={formData.prescription.rightSph}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              prescription: {
                                ...formData.prescription,
                                rightSph: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">CYL</Label>
                        <Input
                          placeholder="0.00"
                          value={formData.prescription.rightCyl}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              prescription: {
                                ...formData.prescription,
                                rightCyl: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">AXIS</Label>
                        <Input
                          placeholder="0"
                          value={formData.prescription.rightAxis}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              prescription: {
                                ...formData.prescription,
                                rightAxis: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">ADD</Label>
                        <Input
                          placeholder="0.00"
                          value={formData.prescription.rightAdd}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              prescription: {
                                ...formData.prescription,
                                rightAdd: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">PRISM</Label>
                        <Input
                          placeholder="0.00"
                          value={formData.prescription.rightPrism}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              prescription: {
                                ...formData.prescription,
                                rightPrism: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">DIA</Label>
                        <Input
                          placeholder="0.00"
                          value={formData.prescription.rightDiameter}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              prescription: {
                                ...formData.prescription,
                                rightDiameter: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">BASE</Label>
                        <Input
                          placeholder="0.00"
                          value={formData.prescription.rightBaseCurve}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              prescription: {
                                ...formData.prescription,
                                rightBaseCurve: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">SEG</Label>
                        <Input
                          placeholder="0.00"
                          value={formData.prescription.rightSegment}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              prescription: {
                                ...formData.prescription,
                                rightSegment: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">PD</Label>
                        <Input
                          placeholder="0.00"
                          value={formData.prescription.rightPupillaryDistance}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              prescription: {
                                ...formData.prescription,
                                rightPupillaryDistance: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Left Eye */}
                  <div>
                    <Label className="text-base font-medium">Left Eye (OS)</Label>
                    <div className="mt-2 grid grid-cols-4 gap-4">
                      <div className="space-y-1">
                        <Label className="text-xs">SPH</Label>
                        <Input
                          placeholder="0.00"
                          value={formData.prescription.leftSph}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              prescription: {
                                ...formData.prescription,
                                leftSph: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">CYL</Label>
                        <Input
                          placeholder="0.00"
                          value={formData.prescription.leftCyl}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              prescription: {
                                ...formData.prescription,
                                leftCyl: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">AXIS</Label>
                        <Input
                          placeholder="0"
                          value={formData.prescription.leftAxis}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              prescription: {
                                ...formData.prescription,
                                leftAxis: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">ADD</Label>
                        <Input
                          placeholder="0.00"
                          value={formData.prescription.leftAdd}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              prescription: {
                                ...formData.prescription,
                                leftAdd: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">PRISM</Label>
                        <Input
                          placeholder="0.00"
                          value={formData.prescription.leftPrism}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              prescription: {
                                ...formData.prescription,
                                leftPrism: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">DIA</Label>
                        <Input
                          placeholder="0.00"
                          value={formData.prescription.leftDiameter}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              prescription: {
                                ...formData.prescription,
                                leftDiameter: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">BASE</Label>
                        <Input
                          placeholder="0.00"
                          value={formData.prescription.leftBaseCurve}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              prescription: {
                                ...formData.prescription,
                                leftBaseCurve: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">SEG</Label>
                        <Input
                          placeholder="0.00"
                          value={formData.prescription.leftSegment}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              prescription: {
                                ...formData.prescription,
                                leftSegment: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">PD</Label>
                        <Input
                          placeholder="0.00"
                          value={formData.prescription.leftPupillaryDistance}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              prescription: {
                                ...formData.prescription,
                                leftPupillaryDistance: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>


                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Payment Summary */}
          <div className="space-y-6">
            <Card className="border shadow-none sticky top-4">
              <CardHeader>
                <CardTitle className="text-base">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>PKR {formData.subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Discount</span>
                    <Input
                      type="number"
                      className="w-24 text-right"
                      placeholder="0"
                      value={formData.discount}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          discount: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                  {formData.tax > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tax</span>
                      <span>PKR {formData.tax.toLocaleString()}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total</span>
                    <span>PKR {formData.total.toLocaleString()}</span>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Amount Paid (PKR)</Label>
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={formData.paid}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          paid: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Payment Method</Label>
                    <Select
                      value={formData.paymentMethod}
                      onValueChange={(value) =>
                        setFormData({ ...formData, paymentMethod: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select method" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cash">Cash</SelectItem>
                        <SelectItem value="card">Card</SelectItem>
                        <SelectItem value="upi">UPI</SelectItem>
                        <SelectItem value="bank">Bank Transfer</SelectItem>
                        <SelectItem value="credit">On Credit</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {formData.total - formData.paid > 0 && (
                    <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-3 dark:border-yellow-900 dark:bg-yellow-950">
                      <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                        Balance Due: PKR {" "}
                        {(formData.total - formData.paid).toFixed(2)}
                      </p>
                    </div>
                  )}
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label>Remarks</Label>
                  <Textarea
                    placeholder="Additional notes..."
                    value={formData.remarks}
                    onChange={(e) =>
                      setFormData({ ...formData, remarks: e.target.value })
                    }
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full gap-2"
                  size="lg"
                  disabled={saving}
                >
                  <Save className="h-4 w-4" />
                  {saving ? "Creating Order..." : "Create Order"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
