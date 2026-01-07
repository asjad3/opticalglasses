"use client";

import React, { useState, useEffect } from "react";
import {
  LineChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const Line_Chart = () => {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(String(currentYear));
  const [sales, setSales] = useState([]);

  useEffect(() => {
    let mounted = true;

    fetch("/data/sales.json")
      .then((res) => res.json())
      .then((json) => {
        let dataForYear = Array.isArray(json[year]) ? json[year] : null;
        if (!dataForYear) {
          const firstYear = Object.keys(json)[0];
          dataForYear = Array.isArray(json[firstYear])
            ? json[firstYear]
            : MONTHS.map((m) => ({ month: m, sales: 0 }));
        }
        const normalized = MONTHS.map((m) => {
          const found = dataForYear.find(
            (d) => String(d.month) === m || String(d.name) === m
          ) || { sales: 0 };
          return { month: m, sales: Number(found.sales) || 0 };
        });

        if (mounted) setSales(normalized);
      })
      .catch((err) => {
        console.error("Failed to load sales.json", err);
        if (mounted) setSales(MONTHS.map((m) => ({ month: m, sales: 0 })));
      });

    return () => {
      mounted = false;
    };
  }, [year]);

  return (
    <div className="bg-background border rounded-xl p-4 md:my-4 md:p-6 mx-2 md:mx-0">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base md:text-lg font-medium text-center md:text-left">
          Order Revenue
        </h2>
        <input
          type="number"
          value={year}
          onChange={(e) => setYear(e.target.value)}
          className="w-24 text-sm border rounded px-2 py-1"
        />
      </div>

      <div className="h-64 md:h-80">
        <ResponsiveContainer width={"100%"} height={"100%"}>
          <LineChart data={sales}>
            <CartesianGrid strokeDasharray="3 3" stroke="#d4d4d8" />
            <XAxis
              dataKey="month"
              stroke="#71717a"
              tick={{ fontSize: 12 }}
              interval="preserveStartEnd"
            />
            <YAxis stroke="#71717a" tick={{ fontSize: 12 }} width={40} />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(255, 255, 255, 0.95)",
                borderColor: "#d4d4d8",
                fontSize: "12px",
              }}
              itemStyle={{ color: "#3f3f46" }}
            />
            <Line
              type="monotone"
              dataKey="sales"
              stroke="#18181b"
              strokeWidth={2}
              dot={{ fill: "#18181b", strokeWidth: 2, r: 3 }}
              activeDot={{ r: 5, strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Line_Chart;
