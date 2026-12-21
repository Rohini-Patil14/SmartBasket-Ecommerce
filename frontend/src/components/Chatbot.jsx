
import { useState } from "react";
import { authFetch } from "../utils/auth";

const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

function Chatbot() {
    const [open, setOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([
        {
            sender: "bot",
            text: "Hello! Welcome to RohiniCart. How can I help you?"
        }
    ]);
    const [loading, setLoading] = useState(false);

    const sendMessage = async () => {
        if (!message.trim() || loading) return;

        const userMessage = message.trim();

        setMessages(prev => [
            ...prev,
            { sender: "user", text: userMessage }
        ]);

        setMessage("");
        setLoading(true);

        try {
            const response = await authFetch(
                `${BASEURL}/api/chatbot/`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        message: userMessage
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || "Unable to get response");
            }

            setMessages(prev => [
                ...prev,
                { sender: "bot", text: data.reply }
            ]);

        } catch (error) {
            setMessages(prev => [
                ...prev,
                {
                    sender: "bot",
                    text: "Sorry, something went wrong. Please try again."
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed bottom-5 right-5 z-50">

            {/* Chat Button */}
            {!open && (
                <button
                    onClick={() => setOpen(true)}
                    className="bg-blue-600 text-white rounded-full w-14 h-14 text-2xl shadow-lg"
                >
                    💬
                </button>
            )}

            {/* Chat Window */}
            {open && (
                <div className="bg-white border rounded-xl shadow-xl w-80 sm:w-96 overflow-hidden">

                    {/* Header */}
                    <div className="bg-blue-600 text-white p-4 flex justify-between items-center">
                        <div>
                            <h3 className="font-bold">
                                RohiniCart Assistant
                            </h3>
                            <p className="text-xs">
                                Customer Support
                            </p>
                        </div>

                        <button
                            onClick={() => setOpen(false)}
                            className="text-xl"
                        >
                            ✕
                        </button>
                    </div>

                    {/* Messages */}
                    <div className="h-80 overflow-y-auto p-3 space-y-3">

                        {messages.map((msg, index) => (
                            <div
                                key={index}
                                className={`flex ${
                                    msg.sender === "user"
                                        ? "justify-end"
                                        : "justify-start"
                                }`}
                            >
                                <p
                                    className={`px-3 py-2 rounded-lg text-sm max-w-[85%] whitespace-pre-line ${
                                        msg.sender === "user"
                                            ? "bg-blue-600 text-white"
                                            : "bg-gray-100 text-gray-800"
                                    }`}
                                >
                                    {msg.text}
                                </p>
                            </div>
                        ))}

                        {loading && (
                            <p className="text-sm text-gray-500">
                                Typing...
                            </p>
                        )}

                    </div>

                    {/* Message Input */}
                    <div className="border-t p-3 flex gap-2">

                        <input
                            type="text"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") sendMessage();
                            }}
                            placeholder="Ask something..."
                            className="border rounded-lg px-3 py-2 flex-1 min-w-0 outline-none"
                        />

                        <button
                            onClick={sendMessage}
                            disabled={loading || !message.trim()}
                            className="bg-blue-600 text-white px-3 py-2 rounded-lg disabled:opacity-50"
                        >
                            Send
                        </button>

                    </div>

                </div>
            )}

        </div>
    );
}

export default Chatbot;



// Chatbot test cases
// Hi

// Show me products

// What is the price of Table Fan?

// Where is my order?

// What is my order status for order 10?

// How can I return a product?

// How can I cancel my order?
