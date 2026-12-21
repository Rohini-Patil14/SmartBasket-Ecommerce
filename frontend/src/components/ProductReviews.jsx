
import { useEffect, useState } from "react";
import { authFetch } from "../utils/auth";

function ProductReviews({ productId }) {
    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

    const [reviews, setReviews] = useState([]);
    const [average, setAverage] = useState(0);
    const [total, setTotal] = useState(0);

    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [message, setMessage] = useState("");

    const fetchReviews = async () => {
        try {
            const response = await fetch(
                `${BASEURL}/api/products/${productId}/reviews/`
            );

            const data = await response.json();

            if (response.ok) {
                setReviews(data.reviews);
                setAverage(data.average_rating);
                setTotal(data.total_reviews);
            }
        } catch (error) {
            console.log("Review error:", error);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, [productId]);

    const submitReview = async (e) => {
        e.preventDefault();
        setMessage("");

        try {
            const response = await authFetch(
                `${BASEURL}/api/products/${productId}/reviews/`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        rating,
                        comment
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(
                    data.error || data.detail || "Unable to submit review"
                );
                return;
            }

            setMessage("Review submitted successfully!");
            setComment("");
            setRating(5);

            await fetchReviews();

        } catch (error) {
            console.log(error);
            setMessage("Something went wrong");
        }
    };

    return (
        <div
            style={{
                width: "100%",
                maxWidth: "320px",
                padding: "14px",
                boxSizing: "border-box",
                height: "fit-content"
            }}
            className="bg-white border border-gray-200 rounded-xl shadow-sm"
        >

            {/* Heading */}

            <h2 className="text-lg font-bold mb-3">
                Customer Reviews
            </h2>

            {/* Average Rating */}

            <div className="mb-3">
                <div className="flex items-center gap-2">
                    <span className="text-yellow-400 text-xl">
                        ★
                    </span>

                    <span className="text-lg font-semibold">
                        {Number(average).toFixed(1)} / 5
                    </span>
                </div>

                <p className="text-gray-500 text-xs mt-1">
                    Based on {total} reviews
                </p>
            </div>

            <hr className="mb-3" />

            {/* Review Form */}

            <form onSubmit={submitReview} className="mb-4">

                <h3 className="font-semibold text-sm mb-2">
                    Write Your Review
                </h3>

                {/* Star Rating */}

                <div className="flex gap-1 mb-3">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            className={`text-2xl ${
                                star <= rating
                                    ? "text-yellow-400"
                                    : "text-gray-300"
                            }`}
                        >
                            ★
                        </button>
                    ))}
                </div>

                {/* Comment */}

                <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Write your product review..."
                    rows={3}
                    required
                    className="w-full border border-gray-300 rounded-lg p-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-400"
                />

                {/* Submit */}

                <button
                    type="submit"
                    className="mt-3 bg-blue-600 text-white px-4 py-2 text-sm rounded-lg hover:bg-blue-700"
                >
                    Submit Review
                </button>

                {message && (
                    <p className="mt-2 text-xs text-blue-600">
                        {message}
                    </p>
                )}

            </form>

            <hr className="mb-3" />

            {/* All Reviews */}

            <h3 className="text-base font-semibold mb-3">
                All Reviews
            </h3>

            <div className="max-h-64 overflow-y-auto">

                {reviews.length === 0 ? (
                    <p className="text-gray-500 text-sm">
                        No reviews yet.
                    </p>
                ) : (
                    reviews.map((review) => (
                        <div
                            key={review.id}
                            className="border-b border-gray-200 py-3"
                        >

                            <p className="font-semibold text-sm">
                                {review.username}
                            </p>

                            <p className="text-yellow-400 text-lg">
                                {"★".repeat(review.rating)}
                                <span className="text-gray-300">
                                    {"★".repeat(5 - review.rating)}
                                </span>
                            </p>

                            <p className="text-gray-700 text-sm mt-1 break-words">
                                {review.comment}
                            </p>

                            <p className="text-gray-400 text-xs mt-2">
                                {new Date(
                                    review.created_at
                                ).toLocaleDateString()}
                            </p>

                            <p className="text-green-600 text-xs mt-1">
                                ✓ Verified Purchase
                            </p>

                        </div>
                    ))
                )}

            </div>

        </div>
    );
}

export default ProductReviews;
