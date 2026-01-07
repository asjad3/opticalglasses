"use client";

import React, { useState } from "react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import NoData from "@/components/NoData";

export default function ReceivableReportPage() {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleRefresh = () => {
    setIsRefreshing(true);
    // Simulate refresh delay
    setTimeout(() => {
      setIsRefreshing(false);
    }, 800);
  };

  const handleSearch = () => {
    // Handle search logic here
    console.log("Searching for:", searchQuery);
  };

  // Placeholder for data - replace with actual data fetching
  const receivables = [];

  const handleExportPDF = () => {
    const doc = new jsPDF();

    const tableColumn = ["First Name", "Last Name", "Mobile", "Phone", "Balance", "Total", "Deposit", "Reference"];
    const tableRows = receivables.map(item => [
      item.firstName,
      item.lastName,
      item.mobile,
      item.phone,
      item.balance,
      item.total,
      item.deposit,
      item.reference
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 20,
    });

    doc.text("Receivable Report", 14, 15);
    doc.save("receivable_report.pdf");
  };

  const handleExportExcel = () => {
    const excelData = receivables.map(item => ({
      "First Name": item.firstName,
      "Last Name": item.lastName,
      "Mobile": item.mobile,
      "Phone": item.phone,
      "Balance": item.balance,
      "Total": item.total,
      "Deposit": item.deposit,
      "Reference": item.reference
    }));

    const ws = XLSX.utils.json_to_sheet(excelData.length ? excelData : [], {
      header: ["First Name", "Last Name", "Mobile", "Phone", "Balance", "Total", "Deposit", "Reference"]
    });

    // If no data, we manually add headers because json_to_sheet with empty array might handle headers differently depending on options
    if (excelData.length === 0) {
      XLSX.utils.sheet_add_aoa(ws, [["First Name", "Last Name", "Mobile", "Phone", "Balance", "Total", "Deposit", "Reference"]], { origin: "A1" });
    }

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Receivables");
    XLSX.writeFile(wb, "receivable_report.xlsx");
  };

  return (
    <main className="min-h-screen bg-background">
      <section className="w-full px-6 py-6">
        {/* Receivable Report Card */}
        <div className="w-full">
          {/* Card Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Receivable Report</h2>

            {/* Action Buttons */}
            <div className="flex items-center space-x-3">
              {/* Refresh Button */}
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isRefreshing ? (
                  <svg className="w-4 h-4 animate-spin inline mr-2" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                )}
                Refresh
              </button>

              {/* Export Button */}
              {/* Export Button */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="px-4 py-2 bg-foreground hover:bg-foreground/90 text-background rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-foreground focus:ring-offset-2 flex items-center">
                    <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Export Report
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handleExportPDF}>
                    Export as PDF
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleExportExcel}>
                    Export as Excel
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Search Section */}
          <div className="mb-6">
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search Customer
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search Customer"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-foreground focus:border-transparent"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>
              </div>
              <div className="flex items-end">
                <button
                  onClick={handleSearch}
                  className="px-6 py-2 bg-foreground hover:bg-foreground/90 text-background rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-foreground focus:ring-offset-2"
                >
                  Search
                </button>
              </div>
            </div>
          </div>

          {/* Receivable Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th scope="col" className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                    First Name
                  </th>
                  <th scope="col" className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                    Last Name
                  </th>
                  <th scope="col" className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                    Mobile
                  </th>
                  <th scope="col" className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                    Phone
                  </th>
                  <th scope="col" className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                    Balance
                  </th>
                  <th scope="col" className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                    Total
                  </th>
                  <th scope="col" className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                    Deposit
                  </th>
                  <th scope="col" className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                    Reference
                  </th>
                  <th scope="col" className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {/* Empty State Row */}
                <tr>
                  <td colSpan="9" className="px-4 py-20 text-center">
                    <NoData message="No data" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}


