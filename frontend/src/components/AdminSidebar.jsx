
import { NavLink } from "react-router-dom";

function AdminSidebar() {
    const links = [
        { name: "Dashboard", path: "/admin/dashboard" },
        { name: "Products", path: "/admin/products" },
        { name: "Orders", path: "/admin/orders" },
        { name: "Customers", path: "/admin/customers" },
        { name: "Sales Reports", path: "/admin/sales-report" }
    ];

    return (
        <aside className="w-60 min-h-screen bg-slate-900 text-white p-5">
            <h2 className="text-2xl font-bold mb-8">RohiniCart</h2>

            <nav className="space-y-3">
                {links.map(link => (
                    <NavLink
                        key={link.path}
                        to={link.path}
                        className={({ isActive }) =>
                            `block p-3 rounded ${
                                isActive
                                    ? "bg-blue-600"
                                    : "hover:bg-slate-700"
                            }`
                        }
                    >
                        {link.name}
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
}

export default AdminSidebar;
