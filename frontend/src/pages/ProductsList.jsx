
import { useEffect, useState } from "react";
import ProductsCard from "../components/ProductsCard.jsx";

function ProductsList() {

    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [sort, setSort] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);


    // Fetch Categories
    useEffect(() => {

        fetch(`${BASEURL}/api/categories/`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch categories");
                }
                return response.json();
            })
            .then((data) => {
                setCategories(data);
            })
            .catch((error) => {
                console.log(error.message);
            });

    }, [BASEURL]);


    // Fetch Products with Search and Filters
    useEffect(() => {

        const params = new URLSearchParams();

        if (search.trim()) {
            params.append("search", search.trim());
        }

        if (category) {
            params.append("category", category);
        }

        if (minPrice !== "") {
            params.append("min_price", minPrice);
        }

        if (maxPrice !== "") {
            params.append("max_price", maxPrice);
        }

        if (sort) {
            params.append("sort", sort);
        }

        setLoading(true);
        setError(null);

        fetch(`${BASEURL}/api/products/?${params.toString()}`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch products");
                }
                return response.json();
            })
            .then((data) => {
                setProducts(data);
                setLoading(false);
            })
            .catch((error) => {
                setError(error.message);
                setLoading(false);
            });

    }, [BASEURL, search, category, minPrice, maxPrice, sort]);


    // Clear Filters
    const clearFilters = () => {
        setSearch("");
        setCategory("");
        setMinPrice("");
        setMaxPrice("");
        setSort("");
    };


    return (

        <div className="min-h-screen bg-gray-100">

            {/* Page Heading */}
            <h1 className="text-2xl font-bold text-center py-4 bg-white shadow-md">
                Products List
            </h1>


            {/* Compact Search and Filter Section */}
            <div className="max-w-7xl mx-auto px-6 pt-5">

                <div className="bg-white rounded-lg shadow-sm p-4 mb-6">

                    <h2 className="text-lg font-semibold mb-3">
                        Search & Filter Products
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">

                        {/* Search Product */}
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />


                        {/* Category Filter */}
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full"
                        >

                            <option value="">All Categories</option>

                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.slug}>
                                    {cat.name}
                                </option>
                            ))}

                        </select>


                        {/* Minimum Price */}
                        <input
                            type="number"
                            min="0"
                            placeholder="Min Price"
                            value={minPrice}
                            onChange={(e) => setMinPrice(e.target.value)}
                            className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full"
                        />


                        {/* Maximum Price */}
                        <input
                            type="number"
                            min="0"
                            placeholder="Max Price"
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(e.target.value)}
                            className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full"
                        />


                        {/* Sorting */}
                        <select
                            value={sort}
                            onChange={(e) => setSort(e.target.value)}
                            className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full"
                        >

                            <option value="">Sort By</option>

                            <option value="price_low">
                                Price: Low to High
                            </option>

                            <option value="price_high">
                                Price: High to Low
                            </option>

                            <option value="popularity">
                                Popularity
                            </option>

                        </select>

                    </div>


                    {/* Clear Filters */}
                    <div className="flex justify-end mt-3">

                        <button
                            onClick={clearFilters}
                            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                        >
                            Clear Filters
                        </button>

                    </div>

                </div>

            </div>


            {/* Available Products */}
            <div className="max-w-7xl mx-auto px-6 pb-8">

                <div className="flex justify-between items-center mb-4">

                    <h2 className="text-xl font-bold text-gray-800">
                        Available Products
                    </h2>

                    <p className="text-sm text-gray-600">
                        {products.length} Products
                    </p>

                </div>


                {/* Loading */}
                {loading && (
                    <p className="text-center py-8 text-gray-600">
                        Loading products...
                    </p>
                )}


                {/* Error */}
                {error && (
                    <p className="text-center py-8 text-red-600">
                        Error: {error}
                    </p>
                )}


                {/* Product Cards */}
                {!loading && !error && (

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">

                        {products.length > 0 ? (

                            products.map((product) => (

                                <ProductsCard
                                    key={product.id}
                                    product={product}
                                />

                            ))

                        ) : (

                            <p className="col-span-full text-center text-gray-500 py-8">
                                No products found. Try different filters.
                            </p>

                        )}

                    </div>

                )}

            </div>

        </div>

    );
}

export default ProductsList;


