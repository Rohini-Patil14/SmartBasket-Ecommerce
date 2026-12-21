
import { useEffect, useState } from "react";
import { authFetch } from "../utils/auth";

const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

const statuses = [
    "Order Placed",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled"
];

function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await authFetch(
                `${BASEURL}/api/admin/orders/`
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.detail || "Unable to load orders");
                return;
            }

            setOrders(data);
        } catch (error) {
            setError("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (orderId, newStatus) => {
        setUpdatingId(orderId);
        setError("");

        try {
            const response = await authFetch(
                `${BASEURL}/api/admin/orders/${orderId}/status/`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        status: newStatus
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || data.detail || "Status update failed");
                return;
            }

            setOrders((previousOrders) =>
                previousOrders.map((order) =>
                    order.id === orderId
                        ? { ...order, status: newStatus }
                        : order
                )
            );

            alert("Order status updated successfully!");
        } catch (error) {
            setError("Unable to update order status");
        } finally {
            setUpdatingId(null);
        }
    };

    if (loading) {
        return <p className="p-6">Loading orders...</p>;
    }

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold mb-6">
                Manage Orders
            </h1>

            {error && (
                <p className="text-red-600 mb-4">{error}</p>
            )}

            {orders.length === 0 ? (
                <p>No orders available.</p>
            ) : (
                <div className="overflow-x-auto bg-white rounded-lg shadow">
                    <table className="w-full text-left">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="p-4">Order ID</th>
                                <th className="p-4">Customer</th>
                                <th className="p-4">Date</th>
                                <th className="p-4">Amount</th>
                                <th className="p-4">Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {orders.map((order) => (
                                <tr key={order.id} className="border-t">
                                    <td className="p-4">
                                        #{order.id}
                                    </td>

                                    <td className="p-4">
                                        {order.username || "Customer"}
                                    </td>

                                    <td className="p-4">
                                        {order.created_at}
                                    </td>

                                    <td className="p-4">
                                        ₹{order.total_amount}
                                    </td>

                                    <td className="p-4">
                                        <select
                                            value={order.status || "Order Placed"}
                                            disabled={
                                                updatingId === order.id
                                            }
                                            onChange={(e) =>
                                                updateStatus(
                                                    order.id,
                                                    e.target.value
                                                )
                                            }
                                            className="border rounded-lg p-2 bg-white"
                                        >
                                            {statuses.map((status) => (
                                                <option
                                                    key={status}
                                                    value={status}
                                                >
                                                    {status}
                                                </option>
                                            ))}
                                        </select>

                                        {updatingId === order.id && (
                                            <p className="text-xs text-blue-600 mt-1">
                                                Updating...
                                            </p>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default AdminOrders;
