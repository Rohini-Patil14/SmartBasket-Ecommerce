
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { authFetch } from "../utils/auth";
import "./Wishlist.css";

function Wishlist() {
    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchWishlist();
    }, []);

    const fetchWishlist = async () => {
        try {
            const response = await authFetch(`${BASEURL}/api/wishlist/`);
            const data = await response.json();

            if (response.ok) {
                const productResponse = await fetch(
                    `${BASEURL}/api/products/`
                );

                const allProducts = await productResponse.json();

                const savedProducts = allProducts.filter(product =>
                    data.product_ids.includes(product.id)
                );

                setProducts(savedProducts);
            }
        } catch (error) {
            console.log("Wishlist error:", error);
        } finally {
            setLoading(false);
        }
    };

    const removeWishlist = async (productId) => {
        try {
            const response = await authFetch(
                `${BASEURL}/api/wishlist/remove/`,
                {
                    method: "POST",
                    body: JSON.stringify({ product_id: productId })
                }
            );

            if (response.ok) {
                setProducts(products.filter(
                    product => product.id !== productId
                ));
            }
        } catch (error) {
            console.log(error);
        }
    };

    if (loading) return <p>Loading wishlist...</p>;

    return (
        <div className="wishlist-page">
            <h2>My Wishlist ❤️</h2>

            {products.length === 0 ? (
                <p>Your wishlist is empty.</p>
            ) : (
                <div className="wishlist-grid">
                    {products.map(product => (
                        <div className="wishlist-card" key={product.id}>

                            <Link to={`/product/${product.id}`}>
                                <img
                                    src={
                                        product.image?.startsWith("http")
                                            ? product.image
                                            : `${BASEURL}${product.image}`
                                    }
                                    alt={product.name}
                                />

                                <h4>{product.name}</h4>
                            </Link>

                            <p>₹{product.price}</p>

                            <button
                                onClick={() => removeWishlist(product.id)}
                            >
                                Remove
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Wishlist;
