
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { authFetch, getAccessToken } from "../utils/auth";

function ProductsCard({ product }) {

    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

    const [isWishlisted, setIsWishlisted] = useState(false);
    const [loading, setLoading] = useState(false);

    // Check wishlist status
    useEffect(() => {

        if (!getAccessToken()) return;

        authFetch(`${BASEURL}/api/wishlist/`)
            .then(response => {
                if (!response.ok) {
                    throw new Error("Failed to load wishlist");
                }
                return response.json();
            })
            .then(data => {
                setIsWishlisted(
                    data.product_ids.includes(product.id)
                );
            })
            .catch(error => console.log(error));

    }, [BASEURL, product.id]);


    // Add or Remove Wishlist
    const handleWishlist = async (e) => {

        e.preventDefault();
        e.stopPropagation();

        if (!getAccessToken()) {
            alert("Please login to use wishlist");
            return;
        }

        if (loading) return;

        setLoading(true);

        const url = isWishlisted
            ? `${BASEURL}/api/wishlist/remove/`
            : `${BASEURL}/api/wishlist/add/`;

        try {

            const response = await authFetch(url, {
                method: "POST",
                body: JSON.stringify({
                    product_id: product.id
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Wishlist update failed");
            }

            setIsWishlisted(!isWishlisted);

        } catch (error) {
            alert(error.message);
        }

        setLoading(false);
    };


    return (

        <Link to={`/product/${product.id}`}>

            <div className="relative bg-white rounded-xl shadow-md hover:shadow-lg hover:scale-[1.02] transition-transform p-4 cursor-pointer">

                {/* Heart Icon */}
                <button
                    onClick={handleWishlist}
                    disabled={loading}
                    type="button"
                    title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                    className="absolute top-5 right-5 z-10 bg-white rounded-full w-10 h-10 flex items-center justify-center shadow hover:scale-110 transition"
                >

                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill={isWishlisted ? "red" : "none"}
                        stroke={isWishlisted ? "red" : "currentColor"}
                        strokeWidth="2"
                        className="w-6 h-6"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
                        />
                    </svg>

                </button>


                {/* Product Image */}
                <img
                    src={`${BASEURL}${product.image}`}
                    alt={product.name}
                    className="w-full h-56 object-cover rounded-lg mb-4"
                />


                {/* Product Name */}
                <h2 className="text-lg font-semibold text-gray-800 truncate">
                    {product.name}
                </h2>


                {/* Product Price */}
                <p className="text-gray-600 font-medium">
                    Rs.{product.price}
                </p>

            </div>

        </Link>

    );

}

export default ProductsCard;

