
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { authFetch } from "../utils/auth";
import "./AccountProfile.css";

function AccountProfile() {

    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

    const [user, setUser] = useState({
        name: "",
        email: "",
        phone: "",
        address: ""
    });

    const [edit, setEdit] = useState(false);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await authFetch(
                `${BASEURL}/api/profile/`
            );

            if (response.ok) {
                const data = await response.json();
                setUser(data);
            } else {
                console.log("Unable to fetch profile");
            }
        } catch (error) {
            console.log(error);
        }
    };

    const handleChange = (e) => {
        setUser({
            ...user,
            [e.target.name]: e.target.value
        });
    };

    const handleSave = async () => {
        try {
            const response = await authFetch(
                `${BASEURL}/api/profile/`,
                {
                    method: "PUT",
                    body: JSON.stringify({
                        email: user.email,
                        phone: user.phone,
                        address: user.address
                    })
                }
            );

            if (response.ok) {
                alert("Profile updated successfully!");
                setEdit(false);
                fetchProfile();
            } else {
                alert("Unable to update profile");
            }

        } catch (error) {
            console.log(error);
        }
    };

    return (
        <div className="account-page">

            <div className="account-layout">

                <div className="account-sidebar">
                    <h3>My Account</h3>
                    <hr />

                    <Link to="/account">My Profile</Link>
                    <Link to="/wishlist">My Wishlist</Link>
                    <Link to="/my-orders">My Orders</Link>
                </div>

                <div className="account-details">

                    <div className="account-header">
                        <h2>Personal Information</h2>

                        <button
                            className="account-edit-btn"
                            onClick={() => setEdit(!edit)}
                        >
                            {edit ? "Cancel" : "Edit Profile"}
                        </button>
                    </div>

                    <hr />

                    <div className="account-form">

                        <label>Name</label>
                        <input
                            name="name"
                            value={user.name || ""}
                            disabled
                        />

                        <label>Email</label>
                        <input
                            type="email"
                            name="email"
                            value={user.email || ""}
                            onChange={handleChange}
                            disabled={!edit}
                        />

                        <label>Phone</label>
                        <input
                            type="text"
                            name="phone"
                            value={user.phone || ""}
                            onChange={handleChange}
                            disabled={!edit}
                        />

                        <label>Address</label>
                        <input
                            type="text"
                            name="address"
                            value={user.address || ""}
                            onChange={handleChange}
                            disabled={!edit}
                        />

                        {edit && (
                            <button
                                className="account-save-btn"
                                onClick={handleSave}
                            >
                                Save Changes
                            </button>
                        )}

                    </div>
                </div>

            </div>
        </div>
    );
}

export default AccountProfile;
