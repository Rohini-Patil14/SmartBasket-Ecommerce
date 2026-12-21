
import { useEffect, useState } from "react";
import { authFetch } from "../utils/auth";

function AdminProducts() {
    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState("");

    const emptyForm = {
        name: "",
        description: "",
        price: "",
        category: "",
        image: null
    };

    const [form, setForm] = useState(emptyForm);

    const loadData = async () => {
        try {
            const [productResponse, categoryResponse] = await Promise.all([
                authFetch(`${BASEURL}/api/admin/products/`),
                authFetch(`${BASEURL}/api/categories/`)
            ]);

            if (!productResponse.ok || !categoryResponse.ok) {
                throw new Error("Unable to load products or categories");
            }

            setProducts(await productResponse.json());
            setCategories(await categoryResponse.json());
        } catch (error) {
            setMessage(error.message);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleChange = (e) => {
        const { name, value, files } = e.target;

        setForm({
            ...form,
            [name]: name === "image" ? files[0] : value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const data = new FormData();

        data.append("name", form.name);
        data.append("description", form.description);
        data.append("price", form.price);
        data.append("category", form.category);

        if (form.image) {
            data.append("image", form.image);
        }

        const url = editingId
            ? `${BASEURL}/api/admin/products/${editingId}/`
            : `${BASEURL}/api/admin/products/`;

        try {
            const response = await authFetch(url, {
                method: editingId ? "PATCH" : "POST",
                body: data
            });

            const result = await response.json();

            if (!response.ok) {
                setMessage(JSON.stringify(result));
                return;
            }

            setMessage(editingId ? "Product updated!" : "Product added!");

            setForm(emptyForm);
            setEditingId(null);
            e.target.reset();
            loadData();
        } catch (error) {
            setMessage("Something went wrong.");
        }
    };

    const handleEdit = (product) => {
        setEditingId(product.id);

        setForm({
            name: product.name,
            description: product.description,
            price: product.price,
            category: String(product.category),
            image: null
        });

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this product?")) {
            return;
        }

        try {
            const response = await authFetch(
                `${BASEURL}/api/admin/products/${id}/`,
                { method: "DELETE" }
            );

            if (!response.ok) {
                setMessage("Unable to delete product.");
                return;
            }

            setMessage("Product deleted successfully.");
            loadData();
        } catch (error) {
            setMessage("Something went wrong.");
        }
    };

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Product Management</h1>

            {message && <p className="mb-4 text-blue-700">{message}</p>}

            <form
                onSubmit={handleSubmit}
                className="bg-white p-5 rounded shadow mb-8 space-y-3"
            >
                <h2 className="text-xl font-bold">
                    {editingId ? "Edit Product" : "Add New Product"}
                </h2>

                <input
                    name="name"
                    placeholder="Product name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    className="w-full border p-2 rounded"
                />

                <textarea
                    name="description"
                    placeholder="Description"
                    value={form.description}
                    onChange={handleChange}
                    className="w-full border p-2 rounded"
                />

                <input
                    name="price"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="Price"
                    value={form.price}
                    onChange={handleChange}
                    required
                    className="w-full border p-2 rounded"
                />

                <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                    className="w-full border p-2 rounded"
                >
                    <option value="">Select Category</option>
                    {categories.map(category => (
                        <option key={category.id} value={category.id}>
                            {category.name}
                        </option>
                    ))}
                </select>

                <input
                    name="image"
                    type="file"
                    accept="image/*"
                    onChange={handleChange}
                    className="w-full border p-2 rounded"
                />

                <div className="flex gap-3">
                    <button className="bg-blue-600 text-white px-5 py-2 rounded">
                        {editingId ? "Update Product" : "Add Product"}
                    </button>

                    {editingId && (
                        <button
                            type="button"
                            onClick={() => {
                                setEditingId(null);
                                setForm(emptyForm);
                            }}
                            className="bg-gray-500 text-white px-5 py-2 rounded"
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            <div className="bg-white rounded shadow overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-slate-200">
                        <tr>
                            <th className="p-3">ID</th>
                            <th className="p-3">Product</th>
                            <th className="p-3">Category</th>
                            <th className="p-3">Price</th>
                            <th className="p-3">Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {products.map(product => (
                            <tr key={product.id} className="border-t">
                                <td className="p-3">{product.id}</td>
                                <td className="p-3">{product.name}</td>
                                <td className="p-3">{product.category_name}</td>
                                <td className="p-3">₹{product.price}</td>
                                <td className="p-3 space-x-2">
                                    <button
                                        onClick={() => handleEdit(product)}
                                        className="bg-yellow-500 text-white px-3 py-1 rounded"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => handleDelete(product.id)}
                                        className="bg-red-500 text-white px-3 py-1 rounded"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}

                        {products.length === 0 && (
                            <tr>
                                <td colSpan="5" className="p-4 text-center">
                                    No products found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default AdminProducts;
