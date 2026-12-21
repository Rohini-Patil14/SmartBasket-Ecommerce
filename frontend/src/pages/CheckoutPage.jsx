
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authFetch } from "../utils/auth";
import { useCart } from "../context/CartContext";

function CheckoutPage() {
    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;
    const navigate = useNavigate();
    const { clearCart } = useCart();

    const [form, setForm] = useState({
        name: "",
        address: "",
        phone: "",
        email: "",
        payment_method: "COD",
    });

    const [couponCode, setCouponCode] = useState("");
    const [couponData, setCouponData] = useState(null);
    const [couponMessage, setCouponMessage] = useState("");
    const [couponError, setCouponError] = useState("");

    const [loading, setLoading] = useState(false);
    const [couponLoading, setCouponLoading] = useState(false);
    const [message, setMessage] = useState("");

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    // Apply Coupon
    const handleApplyCoupon = async () => {

        if (!couponCode.trim()) {
            setCouponError("Please enter coupon code.");
            return;
        }

        setCouponLoading(true);
        setCouponError("");
        setCouponMessage("");

        try {
            const res = await authFetch(
                `${BASEURL}/api/apply-coupon/`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        code: couponCode.trim().toUpperCase(),
                    }),
                }
            );

            const data = await res.json();

            if (!res.ok) {
                setCouponData(null);
                setCouponError(data.error || "Invalid coupon.");
                return;
            }

            setCouponData(data);
            setCouponMessage(data.message || "Coupon applied successfully!");

        } catch (error) {
            console.error("Coupon Error:", error);
            setCouponError("Unable to apply coupon.");
        } finally {
            setCouponLoading(false);
        }
    };

    // Remove Coupon
    const handleRemoveCoupon = () => {
        setCouponData(null);
        setCouponCode("");
        setCouponMessage("");
        setCouponError("");
    };

    // Place Order
    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setMessage("");

        try {
            const orderData = {
                ...form,
                coupon_code: couponData ? couponData.coupon_code : "",
            };

            const res = await authFetch(
                `${BASEURL}/api/orders/create/`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(orderData),
                }
            );

            const data = await res.json();

            if (!res.ok) {
                console.error("Order API Error:", data);

                setMessage(
                    data.error ||
                    data.detail ||
                    "Failed to place order. Please try again."
                );

                return;
            }

            console.log("Order Response:", data);

            setMessage("Order placed successfully!");

            clearCart();

            setTimeout(() => {
                navigate("/");
            }, 2000);

        } catch (error) {
            console.error("Checkout Error:", error);
            setMessage("An error occurred. Please try again.");

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex justify-center items-center py-6 px-4">

            <div className="bg-white shadow-lg rounded-2xl p-8 max-w-md w-full">

                <h1 className="text-3xl font-bold text-center mb-6">
                    Checkout
                </h1>

                <form onSubmit={handleSubmit} className="space-y-4">

                    <input
                        type="text"
                        name="name"
                        placeholder="Full Name"
                        value={form.name}
                        onChange={handleChange}
                        required
                        className="w-full border rounded-lg p-2"
                    />

                    <textarea
                        name="address"
                        placeholder="Full Address"
                        value={form.address}
                        onChange={handleChange}
                        required
                        className="w-full border rounded-lg p-2"
                    />

                    <input
                        type="tel"
                        name="phone"
                        placeholder="Phone Number"
                        value={form.phone}
                        onChange={handleChange}
                        required
                        className="w-full border rounded-lg p-2"
                    />

                    <input
                        type="email"
                        name="email"
                        placeholder="Email"
                        value={form.email}
                        onChange={handleChange}
                        required
                        className="w-full border rounded-lg p-2"
                    />

                    {/* Coupon Section */}
                    <div className="border rounded-lg p-4 bg-gray-50">

                        <h2 className="font-bold text-lg mb-3">
                            Apply Coupon
                        </h2>

                        <div className="flex gap-2">

                        <select
    value={couponCode}
    onChange={(e) => setCouponCode(e.target.value)}
    className="flex-1 border-2 border-gray-400 rounded-xl p-3 text-lg"
>
    <option value="">Select Coupon</option>
    <option value="SAVE10">SAVE10 - 10% OFF</option>
    <option value="FLAT100">FLAT100 - ₹100 OFF</option>
</select>

                            {!couponData ? (
                                <button
                                    type="button"
                                    onClick={handleApplyCoupon}
                                    disabled={couponLoading}
                                    className="bg-blue-500 text-white px-4 rounded-lg hover:bg-blue-600"
                                >
                                    {couponLoading ? "Applying..." : "Apply"}
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={handleRemoveCoupon}
                                    className="bg-red-500 text-white px-4 rounded-lg hover:bg-red-600"
                                >
                                    Remove
                                </button>
                            )}

                        </div>

                        {couponMessage && (
                            <p className="text-green-600 text-sm mt-2">
                                {couponMessage}
                            </p>
                        )}

                        {couponError && (
                            <p className="text-red-600 text-sm mt-2">
                                {couponError}
                            </p>
                        )}

                        {/* Discount Details */}
                        {couponData && (
                            <div className="mt-4 border-t pt-3 space-y-2">

                                <p className="text-sm">
                                    Coupon: <b>{couponData.coupon_code}</b>
                                </p>

                                <p className="flex justify-between">
                                    Subtotal:
                                    <span>
                                        ₹{Number(couponData.subtotal).toFixed(2)}
                                    </span>
                                </p>

                                <p className="flex justify-between text-green-600">
                                    Discount:
                                    <span>
                                        -₹{Number(couponData.discount).toFixed(2)}
                                    </span>
                                </p>

                                <p className="flex justify-between font-bold text-lg border-t pt-2">
                                    Final Total:
                                    <span>
                                        ₹{Number(couponData.final_total).toFixed(2)}
                                    </span>
                                </p>

                            </div>
                        )}

                    </div>

                    {/* Payment Method */}
                    <select
                        name="payment_method"
                        value={form.payment_method}
                        onChange={handleChange}
                        required
                        className="w-full border rounded-lg p-2"
                    >
                        <option value="COD">Cash on Delivery</option>
                        <option value="CreditCard">Online Payment</option>
                    </select>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition duration-300 disabled:bg-gray-400"
                    >
                        {loading ? "Processing..." : "Place Order"}
                    </button>

                    {message && (
                        <p className="text-center text-green-700 font-semibold mt-4">
                            {message}
                        </p>
                    )}

                </form>
            </div>
        </div>
    );
}

export default CheckoutPage;
