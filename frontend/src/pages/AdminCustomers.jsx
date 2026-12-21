
import { useEffect, useState } from "react";
import { authFetch } from "../utils/auth";

function AdminCustomers() {
    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;
    const [customers, setCustomers] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadCustomers = async () => {
            try {
                const response = await authFetch(
                    `${BASEURL}/api/admin/customers/`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.detail || "Unable to load customers");
                }

                setCustomers(data);
            } catch (error) {
                setError(error.message);
            }
        };

        loadCustomers();
    }, []);

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Customer Management</h1>

            {error && <p className="text-red-600">{error}</p>}

            <div className="bg-white rounded shadow overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-slate-200">
                        <tr>
                            <th className="p-3">ID</th>
                            <th className="p-3">Username</th>
                            <th className="p-3">Email</th>
                            <th className="p-3">Phone</th>
                            <th className="p-3">Address</th>
                        </tr>
                    </thead>

                    <tbody>
                        {customers.map(customer => (
                            <tr key={customer.id} className="border-t">
                                <td className="p-3">{customer.id}</td>
                                <td className="p-3">{customer.username}</td>
                                <td className="p-3">{customer.email}</td>
                                <td className="p-3">{customer.phone || "N/A"}</td>
                                <td className="p-3">{customer.address || "N/A"}</td>
                            </tr>
                        ))}

                        {customers.length === 0 && !error && (
                            <tr>
                                <td colSpan="5" className="p-4 text-center">
                                    No customers found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default AdminCustomers;
