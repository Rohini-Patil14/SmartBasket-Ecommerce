
import { useNavigate } from "react-router-dom";
import { clearTokens } from "../utils/auth";

function AdminNavbar() {

    const navigate = useNavigate();

    const handleLogout = () => {
        clearTokens();
        navigate("/login");
    };

    return (
        <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">

            <div>
                <h2 className="text-xl font-semibold text-gray-800">
                    Admin Dashboard
                </h2>

                <p className="text-sm text-gray-500">
                    Welcome to RohiniCart Admin Panel
                </p>
            </div>

            <button
                onClick={handleLogout}
                className="bg-red-500 text-white px-5 py-2 rounded-lg hover:bg-red-600"
            >
                Logout
            </button>

        </header>
    );
}

export default AdminNavbar;
