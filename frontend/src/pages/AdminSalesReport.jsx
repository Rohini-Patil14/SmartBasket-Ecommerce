
import { useEffect, useState } from "react";
import { authFetch } from "../utils/auth";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts";

function AdminSalesReport() {
    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

    const [report, setReport] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadReport = async () => {
            try {
                const response = await authFetch(
                    `${BASEURL}/api/admin/sales-report/`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.detail || "Unable to load sales report");
                }

                setReport(data);
            } catch (error) {
                setError(error.message);
            }
        };

        loadReport();
    }, []);

    if (error) {
        return <p className="text-red-600">{error}</p>;
    }

    if (!report) {
        return <p>Loading sales report...</p>;
    }

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Sales Reports</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                <div className="bg-white p-6 rounded shadow">
                    <h3 className="text-gray-500">Total Revenue</h3>
                    <h2 className="text-3xl font-bold text-green-600">
                        ₹{Number(report.total_revenue).toLocaleString("en-IN")}
                    </h2>
                </div>

                <div className="bg-white p-6 rounded shadow">
                    <h3 className="text-gray-500">Total Orders</h3>
                    <h2 className="text-3xl font-bold text-blue-600">
                        {report.total_orders}
                    </h2>
                </div>
            </div>

            <div className="bg-white p-5 rounded shadow">
                <h2 className="text-xl font-bold mb-5">
                    Monthly Revenue
                </h2>

                {report.monthly_sales.length > 0 ? (
                    <div style={{ width: "100%", height: 350 }}>
                        <ResponsiveContainer>
                            <BarChart data={report.monthly_sales}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="month" />
                                <YAxis />
                                <Tooltip
                                    formatter={(value) => `₹${value}`}
                                />
                                <Bar dataKey="revenue" name="Revenue" fill="#2563eb" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                ) : (
                    <p>No sales data available yet.</p>
                )}
            </div>

            <div className="bg-white p-5 rounded shadow mt-6 overflow-x-auto">
                <h2 className="text-xl font-bold mb-4">
                    Monthly Sales Details
                </h2>

                <table className="w-full text-left">
                    <thead className="bg-slate-200">
                        <tr>
                            <th className="p-3">Month</th>
                            <th className="p-3">Orders</th>
                            <th className="p-3">Revenue</th>
                        </tr>
                    </thead>

                    <tbody>
                        {report.monthly_sales.map((item, index) => (
                            <tr key={index} className="border-t">
                                <td className="p-3">{item.month}</td>
                                <td className="p-3">{item.orders}</td>
                                <td className="p-3">₹{item.revenue}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default AdminSalesReport;
