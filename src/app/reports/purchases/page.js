"use client";
import { useState } from "react";
import { DatePicker } from "@/components/ui/date-picker";
import NoData from "@/components/NoData";

export default function PurchasesReportPage() {
  const [filters, setFilters] = useState({
    branch: "Main Branch",
    productType: "All",
    product: "All",
    vendor: "All",
    fromDate: "",
    toDate: ""
  });

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSearch = () => {
    // Handle search logic here
    console.log("Searching with filters:", filters);
  };

  return (
    <div className="p-6 bg-background min-h-screen">
      {/* Header */}
      <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">
        Purchases Report
      </h1>

      {/* Filter Section */}
      <div className="bg-gray-50 p-6 rounded-lg mb-6">
        {/* First Row of Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          {/* Branch */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Branch <span className="text-red-500">*</span>
            </label>
            <select
              value={filters.branch}
              onChange={(e) => handleFilterChange('branch', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-foreground focus:border-transparent"
            >
              <option value="Main Branch">Main Branch</option>
              <option value="Branch 1">Branch 1</option>
              <option value="Branch 2">Branch 2</option>
            </select>
          </div>

          {/* Product Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Type <span className="text-red-500">*</span>
            </label>
            <select
              value={filters.productType}
              onChange={(e) => handleFilterChange('productType', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-foreground focus:border-transparent"
            >
              <option value="All">All</option>
              <option value="Electronics">Electronics</option>
              <option value="Clothing">Clothing</option>
              <option value="Books">Books</option>
            </select>
          </div>

          {/* Product */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product <span className="text-red-500">*</span>
            </label>
            <select
              value={filters.product}
              onChange={(e) => handleFilterChange('product', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-foreground focus:border-transparent"
            >
              <option value="All">All</option>
              <option value="Product 1">Product 1</option>
              <option value="Product 2">Product 2</option>
              <option value="Product 3">Product 3</option>
            </select>
          </div>

          {/* Vendor */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Vendor <span className="text-red-500">*</span>
            </label>
            <select
              value={filters.vendor}
              onChange={(e) => handleFilterChange('vendor', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-foreground focus:border-transparent"
            >
              <option value="All">All</option>
              <option value="Vendor 1">Vendor 1</option>
              <option value="Vendor 2">Vendor 2</option>
              <option value="Vendor 3">Vendor 3</option>
            </select>
          </div>
        </div>

        {/* Second Row of Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* From Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              From Date <span className="text-red-500">*</span>
            </label>
            <DatePicker
              value={filters.fromDate}
              onChange={(e) => handleFilterChange('fromDate', e.target.value)}
              placeholder="Select Date"
            />
          </div>

          {/* To Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              To Date <span className="text-red-500">*</span>
            </label>
            <DatePicker
              value={filters.toDate}
              onChange={(e) => handleFilterChange('toDate', e.target.value)}
              placeholder="Select Date"
            />
          </div>

          {/* Search Button */}
          <div className="flex items-end">
            <button
              onClick={handleSearch}
              className="w-full bg-foreground hover:bg-foreground/90 text-background font-medium py-2 px-6 rounded-md transition-colors duration-200"
            >
              Search
            </button>
          </div>
        </div>
      </div>

      {/* Data Display Section */}
      <div className="bg-white border border-gray-200 rounded-lg">
        {/* Table Headers */}
        <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
          <div className="grid grid-cols-6 gap-4 text-sm font-medium text-gray-700">
            <div>No</div>
            <div>Invoice No</div>
            <div>Name</div>
            <div>Purchase Date</div>
            <div>Branch</div>
            <div>Total</div>
          </div>
        </div>

        {/* Table Body - Empty State */}
        <div className="px-6 py-12 text-center">
          <NoData message="No data" />
        </div>
      </div>

      {/* Summary Section */}
      <div className="flex justify-end mt-6">
        <div className="flex items-center space-x-4">
          <span className="text-lg font-medium text-gray-700">Total</span>
          <div className="bg-foreground text-background px-6 py-3 rounded-lg">
            <span className="text-xl font-bold">0</span>
          </div>
        </div>
      </div>
    </div>
  );
}


