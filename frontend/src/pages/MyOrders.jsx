
import { useEffect, useState } from "react";
import { authFetch } from "../utils/auth";

function MyOrders() {
    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        authFetch(`${BASEURL}/api/orders/my-orders/`)
            .then(res => res.json())
            .then(data => setOrders(data))
            .catch(error => console.log(error));
    }, []);

    const downloadInvoice = async (orderId) => {
        const response = await authFetch(
            `${BASEURL}/api/orders/${orderId}/invoice/`
        );

        if (!response.ok) {
            alert("Unable to download invoice");
            return;
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = `Invoice_${orderId}.pdf`;
        link.click();

        window.URL.revokeObjectURL(url);
    };

    return (
        <div className="p-6">
            <h2 className="text-2xl font-bold mb-5">My Orders</h2>

            {orders.length === 0 ? (
                <p>No orders found.</p>
            ) : (
                orders.map(order => (
                    <div key={order.id}
                        className="border rounded-lg p-4 mb-4">

                        <h3 className="font-bold">
                            Order #{order.id}
                        </h3>

                        <p>Date: {order.created_at}</p>
                        <p>Total: ₹{order.total_amount}</p>

                        <button
                            onClick={() => downloadInvoice(order.id)}
                            className="bg-blue-600 text-white px-4 py-2 rounded mt-3"
                        >
                            Download Invoice
                        </button>
                    </div>
                ))
            )}
        </div>
    );
}

export default MyOrders;
