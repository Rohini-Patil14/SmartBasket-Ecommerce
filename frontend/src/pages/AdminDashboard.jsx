
import { useEffect, useState } from "react";
import { authFetch, getAccessToken } from "../utils/auth";

function AdminDashboard() {
    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboard = async () => {
            const token = getAccessToken();

            if (!token) {
                setError("Please login first. Access token not found.");
                setLoading(false);
                return;
            }

            try {
                const response = await authFetch(
                    `${BASEURL}/api/admin/dashboard/`
                );

                const data = await response.json();

                if (!response.ok) {
                    setError(data.detail || "Unable to load dashboard");
                    return;
                }

                setDashboard(data);
            } catch (err) {
                setError("Something went wrong while loading dashboard.");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, [BASEURL]);

    const cardStyle = {
        backgroundColor: "white",
        padding: "25px",
        borderRadius: "10px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
    };

    return (
        <div style={{
            padding: "30px",
            minHeight: "500px",
            backgroundColor: "#f1f5f9",
            color: "#1e293b"
        }}>
            <h1 style={{
                fontSize: "32px",
                fontWeight: "bold",
                marginBottom: "25px"
            }}>
                Admin Dashboard
            </h1>

            {loading && <p>Loading dashboard...</p>}

            {error && (
                <p style={{ color: "red", fontSize: "18px" }}>
                    {error}
                </p>
            )}

            {dashboard && (
                <>
                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                        gap: "20px"
                    }}>
                        <div style={cardStyle}>
                            <h3>Total Users</h3>
                            <h2>{dashboard.total_users}</h2>
                        </div>

                        <div style={cardStyle}>
                            <h3>Total Products</h3>
                            <h2>{dashboard.total_products}</h2>
                        </div>

                        <div style={cardStyle}>
                            <h3>Total Categories</h3>
                            <h2>{dashboard.total_categories}</h2>
                        </div>

                        <div style={cardStyle}>
                            <h3>Total Orders</h3>
                            <h2>{dashboard.total_orders}</h2>
                        </div>

                        <div style={cardStyle}>
                            <h3>Total Revenue</h3>
                            <h2>₹{dashboard.total_revenue}</h2>
                        </div>
                    </div>

                    <div style={{
                        ...cardStyle,
                        marginTop: "25px"
                    }}>
                        <h2>Recent Orders</h2>

                        {dashboard.recent_orders?.length > 0 ? (
                            <table width="100%" cellPadding="12">
                                <thead>
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Customer</th>
                                        <th>Date</th>
                                        <th>Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {dashboard.recent_orders.map(order => (
                                        <tr key={order.id}>
                                            <td>{order.id}</td>
                                            <td>{order.username || "Guest"}</td>
                                            <td>{order.created_at}</td>
                                            <td>₹{order.total_amount}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <p>No orders found.</p>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}

export default AdminDashboard;
