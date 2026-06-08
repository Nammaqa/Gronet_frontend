import { useState, useEffect, useRef, useCallback } from "react";
import { MoreVertical, Send, ArrowLeft, Loader2 } from "lucide-react";
import api from "../services/api";

// ── Helpers ───────────────────────────────────────────
function formatTime(dateStr) {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getInitials(name = "") {
    return name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "U";
}

function Avatar({ src, name, size = "w-9 h-9" }) {
    if (src) return <img src={src} alt={name} className={`${size} rounded-full object-cover flex-shrink-0`} />;
    return (
        <div className={`${size} rounded-full bg-gradient-to-br from-[#031D4E] to-[#2563eb] flex items-center justify-center flex-shrink-0`}>
            <span className="text-white font-bold text-xs">{getInitials(name)}</span>
        </div>
    );
}

export default function ActiveChart({ selectedChat, onBack }) {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [sending, setSending] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const bottomRef = useRef(null);
    const inputRef = useRef(null);

    // Current user from localStorage
    const currentUser = (() => {
        try { return JSON.parse(localStorage.getItem("user") || "{}"); } catch { return {}; }
    })();

    // The ID of the person we're chatting with
    const recipientId = selectedChat?.userId || selectedChat?.id;
    const recipientName = selectedChat?.name || selectedChat?.displayName || "Unknown";

    // ── Fetch conversation ────────────────────────────
    const fetchMessages = useCallback(async () => {
        if (!recipientId) return;
        setLoading(true);
        setError(null);
        try {
            const res = await api.get(`/messages/${recipientId}`);
            const list = res?.data || res || [];
            setMessages(Array.isArray(list) ? list : []);
        } catch {
            setError("Could not load messages.");
        } finally {
            setLoading(false);
        }
    }, [recipientId]);

    useEffect(() => {
        setMessages([]);
        fetchMessages();
        inputRef.current?.focus();
    }, [recipientId]); // eslint-disable-line react-hooks/exhaustive-deps

    // Scroll to bottom on new messages
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // ── Send message ──────────────────────────────────
    const handleSend = async () => {
        const text = input.trim();
        if (!text || !recipientId || sending) return;

        // Optimistic update
        const tempMsg = {
            id: `temp-${Date.now()}`,
            content: text,
            senderId: currentUser?.id || "me",
            createdAt: new Date().toISOString(),
            _pending: true,
        };
        setMessages((prev) => [...prev, tempMsg]);
        setInput("");

        setSending(true);
        try {
            const res = await api.post("/messages", { recipientId, content: text });
            const saved = res?.data || res;
            // Replace temp with real message
            setMessages((prev) =>
                prev.map((m) => (m.id === tempMsg.id ? { ...saved, _pending: false } : m))
            );
        } catch (err) {
            // Remove failed optimistic message
            setMessages((prev) => prev.filter((m) => m.id !== tempMsg.id));
            setError(err?.message || "Failed to send message.");
            setInput(text); // Restore input
        } finally {
            setSending(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const isMyMessage = (msg) =>
        msg.senderId === currentUser?.id ||
        msg.senderId === currentUser?.enquiryId ||
        msg._pending;

    return (
        <div className="flex flex-col h-full bg-[#f4f6fb]">

            {/* ── Header ── */}
            <div className="flex justify-between items-center px-4 py-3 bg-white border-b border-gray-200 shadow-sm">
                <div className="flex items-center gap-3">
                    {onBack && (
                        <button onClick={onBack} className="md:hidden p-1 hover:bg-gray-100 rounded-lg transition-colors">
                            <ArrowLeft size={20} className="text-gray-600" />
                        </button>
                    )}
                    <Avatar src={selectedChat?.avatar} name={recipientName} />
                    <div>
                        <h4 className="text-sm font-semibold text-gray-900">{recipientName}</h4>
                        <span className="text-xs text-green-600 font-medium">Online</span>
                    </div>
                </div>
                <MoreVertical className="cursor-pointer text-gray-400 hover:text-gray-600 transition-colors" size={20} />
            </div>

            {/* ── Messages area ── */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3">

                {loading && (
                    <div className="flex justify-center items-center py-10">
                        <Loader2 className="animate-spin text-[#031d4e]" size={24} />
                    </div>
                )}

                {!loading && messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-center py-10">
                        <div className="text-4xl mb-3">💬</div>
                        <p className="text-gray-500 font-semibold text-sm">No messages yet</p>
                        <p className="text-gray-400 text-xs mt-1">Say hello to {recipientName}!</p>
                    </div>
                )}

                {messages.map((msg) => {
                    const mine = isMyMessage(msg);
                    return (
                        <div key={msg.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                            <div className={`max-w-[70%] px-4 py-2.5 rounded-2xl ${
                                mine
                                    ? `bg-[#031d4e] text-white rounded-tr-sm ${msg._pending ? "opacity-60" : ""}`
                                    : "bg-white text-gray-800 shadow-sm rounded-tl-sm"
                            }`}>
                                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                                <span className={`text-[10px] block mt-1 ${mine ? "text-white/60 text-right" : "text-gray-400"}`}>
                                    {msg._pending ? "Sending…" : formatTime(msg.createdAt)}
                                </span>
                            </div>
                        </div>
                    );
                })}

                {/* Error toast */}
                {error && (
                    <div className="flex justify-center">
                        <div className="bg-red-50 border border-red-200 text-red-600 text-xs font-medium px-4 py-2 rounded-full">
                            ⚠️ {error}
                            <button onClick={() => setError(null)} className="ml-2 underline">Dismiss</button>
                        </div>
                    </div>
                )}

                <div ref={bottomRef} />
            </div>

            {/* ── Input bar ── */}
            <div className="flex items-end gap-3 px-4 py-3 bg-white border-t border-gray-200">
                <textarea
                    ref={inputRef}
                    rows={1}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type your message…"
                    disabled={sending || !recipientId}
                    className="flex-1 px-4 py-2.5 rounded-2xl bg-[#f1f3f7] outline-none text-sm resize-none max-h-32 disabled:opacity-50 transition-all"
                    style={{ minHeight: "42px" }}
                    onInput={(e) => {
                        e.target.style.height = "auto";
                        e.target.style.height = Math.min(e.target.scrollHeight, 128) + "px";
                    }}
                />
                <button
                    onClick={handleSend}
                    disabled={!input.trim() || sending || !recipientId}
                    className="bg-[#031d4e] hover:bg-[#1a3a8a] text-white p-2.5 rounded-full transition-all duration-200 flex-shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    {sending
                        ? <Loader2 size={18} className="animate-spin" />
                        : <Send size={18} />
                    }
                </button>
            </div>

        </div>
    );
}
