
import { Outlet, useNavigate } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import { clearTokens } from "../utils/auth";

function AdminLayout() {
    const navigate = useNavigate();

    const handleLogout = () => {
        clearTokens();
        navigate("/login");
    };

    return (
        <div className="flex min-h-screen bg-slate-100">
            <AdminSidebar />

            <div className="flex-1 min-w-0">
                <header className="bg-white shadow p-4 flex justify-between items-center">
                    <h2 className="text-xl font-bold">Admin Panel</h2>

                    <button
                        onClick={handleLogout}
                        className="bg-red-500 text-white px-4 py-2 rounded"
                    >
                        Logout
                    </button>
                </header>

                <main className="p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default AdminLayout;
