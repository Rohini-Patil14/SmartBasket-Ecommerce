
import { useEffect, useState } from "react";
import { authFetch } from "../utils/auth";

const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

const steps = [
    "Order Placed",
    "Processing",
    "Shipped",
    "Delivered"
];

function OrderTracking() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [downloading, setDownloading] = useState(null);
    const [cancelling, setCancelling] = useState(null);
    // Fetch Orders
    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await authFetch(
                    `${BASEURL}/api/orders/my/`
                );

                const data = await response.json();

                if (!response.ok) {
                    setError(data.detail || "Unable to load orders");
                    return;
                }

                setOrders(data);
            } catch (err) {
                setError("Something went wrong");
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    // Download Invoice
    const downloadInvoice = async (orderId) => {
        try {
            setDownloading(orderId);

            const response = await authFetch(
                `${BASEURL}/api/orders/${orderId}/invoice/`
            );

            if (!response.ok) {
                const data = await response.json();
                alert(data.detail || "Invoice generation failed");
                return;
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = url;
            link.download = `Invoice_${orderId}.pdf`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(url);

        } catch (err) {
            alert("Unable to download invoice");
        } finally {
            setDownloading(null);
        }
    };
    const cancelOrder = async (orderId) => {

        if (!window.confirm("Are you sure you want to cancel this order?")) {
            return;
        }
    
        try {
            setCancelling(orderId);
    
            const response = await authFetch(
                `${BASEURL}/api/orders/${orderId}/cancel/`,
                {
                    method: "POST"
                }
            );
    
            const data = await response.json();
    
            if (!response.ok) {
                alert(data.detail || "Unable to cancel order");
                return;
            }
    
            setOrders(prevOrders =>
                prevOrders.map(order =>
                    order.id === orderId
                        ? { ...order, status: "Cancelled" }
                        : order
                )
            );
    
            alert("Order cancelled successfully!");
    
        } catch (error) {
            alert("Something went wrong");
        } finally {
            setCancelling(null);
        }
    };
    if (loading) {
        return <p className="p-6">Loading orders...</p>;
    }

    if (error) {
        return <p className="p-6 text-red-600">{error}</p>;
    }

    return (
        <div className="max-w-5xl mx-auto p-6">

            <h1 className="text-3xl font-bold mb-6">
                My Orders
            </h1>

            {orders.length === 0 ? (
                <p>No orders found.</p>
            ) : (
                <div className="space-y-6">

                    {orders.map((order) => {
                        const currentStep = steps.indexOf(order.status);

                        return (
                            <div
                                key={order.id}
                                className="border rounded-xl p-5 shadow-sm"
                            >

                                {/* Order Details */}
                                <div className="flex justify-between flex-wrap gap-3 mb-5">

                                    <div>
                                        <h2 className="font-bold text-lg">
                                            Order #{order.id}
                                        </h2>

                                        <p className="text-gray-500 text-sm">
                                            Date: {order.created_at}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="font-semibold">
                                            ₹{order.total_amount}
                                        </p>

                                        <span className="text-sm font-semibold">
                                            {order.status}
                                        </span>
                                    </div>

                                </div>

                                {/* Order Tracking */}
                                {order.status === "Cancelled" ? (

                                    <p className="text-red-600 font-semibold">
                                        This order has been cancelled.
                                    </p>

                                ) : (

                                    <div className="grid grid-cols-4 gap-2">

                                        {steps.map((step, index) => (
                                            <div
                                                key={step}
                                                className="text-center"
                                            >
                                                <div
                                                    className={`h-3 rounded-full ${
                                                        currentStep >= index
                                                            ? "bg-green-500"
                                                            : "bg-gray-200"
                                                    }`}
                                                ></div>

                                                <p className="text-xs mt-2">
                                                    {step}
                                                </p>
                                            </div>
                                        ))}

                                    </div>
                                )}

                                {/* Ordered Products */}
                                <div className="mt-5 border-t pt-4">

                                    <h3 className="font-semibold mb-2">
                                        Ordered Products
                                    </h3>

                                    {order.items?.map((item) => (
                                        <p
                                            key={item.id}
                                            className="text-sm text-gray-600"
                                        >
                                            {item.product_name} × {item.quantity}
                                        </p>
                                    ))}

                                </div>

                                {/* Download Invoice */}
                                <div className="mt-4 border-t pt-4">

                                    <button
                                        onClick={() => downloadInvoice(order.id)}
                                        disabled={downloading === order.id}
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg disabled:opacity-50"
                                    >
                                        {downloading === order.id
                                            ? "Generating Invoice..."
                                            : "Download Invoice"}
                                    </button>
                                    {["Order Placed", "Processing"].includes(order.status) && (
    <button
        onClick={() => cancelOrder(order.id)}
        disabled={cancelling === order.id}
        className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg ml-3 disabled:opacity-50"
    >
        {cancelling === order.id
            ? "Cancelling..."
            : "Cancel Order"}
    </button>
)}
                                </div>

                            </div>
                        );
                    })}

                </div>
            )}

        </div>
    );
}

export default OrderTracking;
