import { useState, useEffect } from "react";
import { Plus, Search, MessageSquare, Loader2 } from "lucide-react";
import BottomNav from "../components/layout/BottomNav.jsx";
import ActiveChart from "./ActiveChart.jsx";
import { useNavigate } from "react-router-dom";
import api from "../services/api.js";

// ── Helpers ───────────────────────────────────────────
function getInitials(name = "") {
    return name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "U";
}

function timeAgo(dateStr) {
    if (!dateStr) return "";
    const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
    if (diff < 60) return "now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    return new Date(dateStr).toLocaleDateString([], { month: "short", day: "numeric" });
}

// ── Chat List Item ────────────────────────────────────
function ChatListItem({ conv, active, onClick, currentUserId }) {
    const other = conv.senderId === currentUserId ? conv.recipient : conv.sender;
    const name = other?.displayName || other?.name || "Unknown";
    const avatar = other?.avatar;
    const lastMsg = conv.lastMessage?.content || conv.content || "";
    const time = timeAgo(conv.lastMessage?.createdAt || conv.createdAt || conv.updatedAt);
    const unread = conv.unreadCount > 0;

    return (
        <div
            onClick={() => onClick({ ...conv, userId: other?.id, name, avatar })}
            className={`flex items-center gap-3 p-3 rounded-2xl cursor-pointer transition-all
                ${active ? "bg-[#e0e7ff]" : "hover:bg-[#e8ebf2]"}`}
        >
            {/* Avatar */}
            {avatar
                ? <img src={avatar} alt={name} className="w-11 h-11 rounded-full object-cover flex-shrink-0" />
                : (
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#031D4E] to-[#2563eb] flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-bold text-sm">{getInitials(name)}</span>
                    </div>
                )
            }

            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                    <h4 className={`text-[14px] truncate ${unread ? "font-bold text-gray-900" : "font-semibold text-gray-700"}`}>
                        {name}
                    </h4>
                    <span className="text-[11px] text-gray-400 flex-shrink-0 ml-2">{time}</span>
                </div>
                <div className="flex items-center gap-1">
                    <p className={`text-[13px] truncate ${unread ? "text-gray-800 font-medium" : "text-gray-400"}`}>
                        {lastMsg || "Start a conversation"}
                    </p>
                    {unread && (
                        <span className="flex-shrink-0 w-2 h-2 bg-[#031d4e] rounded-full ml-1" />
                    )}
                </div>
            </div>
        </div>
    );
}

// ── Sidebar ───────────────────────────────────────────
function Sidebar({ onSelectChat, selectedChat, conversations, loading, currentUserId }) {
    const [search, setSearch] = useState("");

    const filtered = conversations.filter((c) => {
        const other = c.senderId === currentUserId ? c.recipient : c.sender;
        const name = other?.displayName || other?.name || "";
        return name.toLowerCase().includes(search.toLowerCase());
    });

    return (
        <div className="bg-[#f1f3f9] p-4 h-full flex flex-col overflow-hidden">

            {/* Header */}
            <div className="flex justify-between items-center mb-4 flex-shrink-0">
                <h2 className="text-lg font-bold text-gray-900">Messages</h2>
                <button className="bg-[#031d4e] text-white p-2.5 rounded-xl shadow hover:bg-[#1a3a8a] transition-colors">
                    <Plus size={18} />
                </button>
            </div>

            {/* Search */}
            <div className="relative mb-4 flex-shrink-0">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search conversations..."
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#e1e2ec] outline-none text-sm"
                />
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto flex flex-col gap-1">
                {loading ? (
                    <div className="flex justify-center py-8">
                        <Loader2 className="animate-spin text-[#031d4e]" size={22} />
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-10">
                        <p className="text-gray-400 text-sm">
                            {search ? "No conversations match." : "No conversations yet."}
                        </p>
                    </div>
                ) : (
                    filtered.map((conv) => (
                        <ChatListItem
                            key={conv.id}
                            conv={conv}
                            active={selectedChat?.id === conv.id}
                            onClick={onSelectChat}
                            currentUserId={currentUserId}
                        />
                    ))
                )}
            </div>
        </div>
    );
}

// ── Empty State ───────────────────────────────────────
function EmptyState() {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center px-6">
            <div className="w-16 h-16 bg-[#e1e2ec] rounded-2xl flex items-center justify-center mb-5">
                <MessageSquare size={28} className="text-[#031d4e]" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Select a conversation</h2>
            <p className="text-gray-400 text-sm max-w-xs">
                Choose a chat from the sidebar or start a new conversation.
            </p>
        </div>
    );
}

// ── Main Page ─────────────────────────────────────────
export default function Messaging() {
    const [selectedChat, setSelectedChat] = useState(null);
    const [conversations, setConversations] = useState([]);
    const [convsLoading, setConvsLoading] = useState(true);
    const navigate = useNavigate();

    const currentUser = (() => {
        try { return JSON.parse(localStorage.getItem("user") || "{}"); } catch { return {}; }
    })();

    // Fetch conversation list
    useEffect(() => {
        setConvsLoading(true);
        api.get("/messages/conversations")
            .then((res) => {
                const list = res?.data || res || [];
                setConversations(Array.isArray(list) ? list : []);
            })
            .catch(() => setConversations([]))
            .finally(() => setConvsLoading(false));
    }, []);

    return (
        <>
            {/* Navbar — only on list view (mobile) */}
            {!selectedChat && (
                <nav className="w-full bg-white shadow-sm sticky top-0 z-50">
                    <div className="flex items-center justify-between px-4 py-3">
                        <div className="flex items-center gap-4">
                            <img
                                src="/assets/icons/MenuIcon.svg"
                                className="w-5 h-5 cursor-pointer"
                                onClick={() => navigate("/groups")}
                                alt="menu"
                            />
                            <img src="/assets/icons/NammaQALogo.png" className="w-[180px]" alt="logo" />
                        </div>
                        <Search className="w-5 h-5 text-gray-600 cursor-pointer" />
                    </div>
                </nav>
            )}

            <div className="h-screen bg-[#f1f3f9] md:flex overflow-hidden">

                {/* ── Mobile view ── */}
                <div className="md:hidden h-full">
                    {selectedChat ? (
                        <ActiveChart
                            selectedChat={selectedChat}
                            onBack={() => setSelectedChat(null)}
                        />
                    ) : (
                        <Sidebar
                            onSelectChat={setSelectedChat}
                            selectedChat={selectedChat}
                            conversations={conversations}
                            loading={convsLoading}
                            currentUserId={currentUser?.id}
                        />
                    )}
                </div>

                {/* ── Desktop view ── */}
                <div className="hidden md:flex w-full h-full overflow-hidden">
                    <div className="w-[300px] border-r h-full">
                        <Sidebar
                            onSelectChat={setSelectedChat}
                            selectedChat={selectedChat}
                            conversations={conversations}
                            loading={convsLoading}
                            currentUserId={currentUser?.id}
                        />
                    </div>
                    <div className="flex-1 flex flex-col h-full">
                        {selectedChat
                            ? <ActiveChart selectedChat={selectedChat} />
                            : <EmptyState />
                        }
                    </div>
                </div>

                {!selectedChat && <BottomNav />}
            </div>
        </>
    );
}
