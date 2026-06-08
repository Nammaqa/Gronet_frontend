import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
    getMyNetwork,
    getRequestsReceived,
    getRequestsSent,
    getConnectionSuggestions,
    sendConnectionRequest,
    acceptConnectionRequest,
    rejectConnectionRequest,
} from "../services/api";
import Navbar from "../components/Navbar/Navbar";

// ── Helpers ───────────────────────────────────────────
function getInitials(name = "") {
    return name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "U";
}

function Avatar({ src, name, size = "w-14 h-14" }) {
    if (src) return <img src={src} alt={name} className={`${size} rounded-xl object-cover flex-shrink-0`} />;
    return (
        <div className={`${size} rounded-xl bg-gradient-to-br from-[#031D4E] to-[#2563eb] flex items-center justify-center flex-shrink-0`}>
            <span className="text-white font-bold text-base">{getInitials(name)}</span>
        </div>
    );
}

// ── Skeleton card ─────────────────────────────────────
function SkeletonCard({ compact }) {
    return compact ? (
        <div className="flex gap-3 p-4 bg-white rounded-xl animate-pulse">
            <div className="w-14 h-14 rounded-xl bg-gray-200 flex-shrink-0" />
            <div className="flex-1 space-y-2 py-1">
                <div className="h-3 bg-gray-200 rounded w-3/4" />
                <div className="h-2.5 bg-gray-200 rounded w-1/2" />
                <div className="flex gap-2 mt-1">
                    <div className="h-8 bg-gray-200 rounded-lg flex-1" />
                    <div className="h-8 bg-gray-200 rounded-lg flex-1" />
                </div>
            </div>
        </div>
    ) : (
        <div className="bg-white p-5 rounded-xl text-center animate-pulse">
            <div className="w-20 h-20 rounded-xl bg-gray-200 mx-auto" />
            <div className="h-3 bg-gray-200 rounded w-2/3 mx-auto mt-3" />
            <div className="h-2.5 bg-gray-200 rounded w-1/2 mx-auto mt-2" />
            <div className="h-8 bg-gray-200 rounded-lg mt-3" />
        </div>
    );
}

// ── Empty state ───────────────────────────────────────
function EmptyState({ icon, title, subtitle, action }) {
    return (
        <div className="flex flex-col items-center justify-center py-16 text-center col-span-full">
            <div className="text-5xl mb-3">{icon}</div>
            <p className="font-bold text-gray-700">{title}</p>
            <p className="text-sm text-gray-400 mt-1 max-w-xs">{subtitle}</p>
            {action}
        </div>
    );
}

// ── Requests Received card ────────────────────────────
function ReceivedCard({ conn, onAccept, onReject, actionLoading }) {
    const user = conn.sender || conn;
    const name = user.displayName || user.name || "Unknown";
    const loading = actionLoading === conn.id;

    return (
        <div className="flex gap-4 bg-white p-4 rounded-xl items-start shadow-sm">
            <Avatar src={user.avatar} name={name} />
            <div className="flex-1 min-w-0">
                <h4 className="font-bold text-sm text-gray-900 truncate">{name}</h4>
                {user.designation && <p className="text-xs text-gray-500 mt-0.5">{user.designation}</p>}
                <div className="flex gap-2 mt-3">
                    <button
                        onClick={() => onAccept(conn.id)}
                        disabled={loading}
                        className="flex-1 bg-[#031d4e] text-white text-xs font-bold px-3 py-2 rounded-lg hover:bg-[#1a3a8a] transition-colors disabled:opacity-50"
                    >
                        {loading ? "…" : "✔ Accept"}
                    </button>
                    <button
                        onClick={() => onReject(conn.id)}
                        disabled={loading}
                        className="flex-1 bg-red-50 text-red-600 border border-red-200 text-xs font-bold px-3 py-2 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
                    >
                        {loading ? "…" : "✖ Reject"}
                    </button>
                </div>
            </div>
        </div>
    );
}

// ── Requests Sent card ────────────────────────────────
function SentCard({ conn }) {
    const user = conn.recipient || conn;
    const name = user.displayName || user.name || "Unknown";
    return (
        <div className="flex gap-4 bg-white p-4 rounded-xl items-center shadow-sm">
            <Avatar src={user.avatar} name={name} />
            <div className="flex-1 min-w-0">
                <h4 className="font-bold text-sm text-gray-900 truncate">{name}</h4>
                {user.designation && <p className="text-xs text-gray-500 mt-0.5">{user.designation}</p>}
                <span className="inline-block mt-2 px-2.5 py-1 bg-yellow-50 text-yellow-700 border border-yellow-200 text-xs font-bold rounded-full">
                    ⏳ Pending
                </span>
            </div>
        </div>
    );
}

// ── My Network card ───────────────────────────────────
function NetworkCard({ conn, currentUserId, navigate }) {
    const other = conn.senderId === currentUserId ? conn.recipient : conn.sender;
    const name = other?.displayName || other?.name || "Unknown";
    return (
        <div className="bg-white p-5 rounded-xl text-center shadow-sm hover:shadow-md transition-shadow">
            <Avatar src={other?.avatar} name={name} size="w-20 h-20" />
            <h4 className="mt-3 font-bold text-sm text-gray-900">{name}</h4>
            {other?.designation && <p className="text-xs text-gray-500 mt-0.5">{other.designation}</p>}
            <button
                onClick={() => navigate("/messages")}
                className="mt-3 w-full bg-[#031d4e] text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-[#1a3a8a] transition-colors"
            >
                💬 Message
            </button>
        </div>
    );
}

// ── Suggestion card ───────────────────────────────────
function SuggestionCard({ user, onConnect, connectLoading, connected }) {
    const name = user.displayName || user.name || "Unknown";
    const loading = connectLoading === user.id;

    return (
        <div className="bg-white p-5 rounded-xl text-center shadow-sm hover:shadow-md transition-shadow">
            <Avatar src={user.avatar} name={name} size="w-20 h-20" />
            <h4 className="mt-3 font-bold text-sm text-gray-900">{name}</h4>
            {user.designation && <p className="text-xs text-gray-500 mt-0.5">{user.designation}</p>}
            {connected ? (
                <span className="inline-block mt-3 px-3 py-1.5 bg-green-50 text-green-700 text-xs font-bold rounded-lg border border-green-200">
                    ✓ Request Sent
                </span>
            ) : (
                <button
                    onClick={() => onConnect(user.id)}
                    disabled={loading}
                    className="mt-3 w-full bg-[#031d4e] text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-[#1a3a8a] transition-colors disabled:opacity-50"
                >
                    {loading ? (
                        <span className="flex items-center justify-center gap-1">
                            <svg className="animate-spin w-3 h-3" viewBox="0 0 24 24" fill="none">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                        </span>
                    ) : "+ Connect"}
                </button>
            )}
        </div>
    );
}

// ── Tabs config ───────────────────────────────────────
const TABS = [
    { id: "requests-received", label: "Requests Received" },
    { id: "requests-sent",     label: "Requests Sent" },
    { id: "my-network",        label: "My Network" },
    { id: "suggestions",       label: "Suggestions" },
];

// ── Main Component ────────────────────────────────────
export default function MyGronetters() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("requests-received");
    const [tabData, setTabData] = useState({});
    const [loading, setLoading] = useState({});
    const [errors, setErrors] = useState({});
    const [actionLoading, setActionLoading] = useState(null); // for accept/reject
    const [connectLoading, setConnectLoading] = useState(null);
    const [connectedSet, setConnectedSet] = useState(new Set());
    const [open, setOpen] = useState(false);

    const currentUserId = (() => {
        try { return JSON.parse(localStorage.getItem("user") || "{}").id; } catch { return null; }
    })();

    const fetchTab = useCallback(async (tab) => {
        if (loading[tab]) return;
        setLoading((l) => ({ ...l, [tab]: true }));
        setErrors((e) => ({ ...e, [tab]: null }));
        try {
            let res;
            if (tab === "requests-received") res = await getRequestsReceived();
            else if (tab === "requests-sent")    res = await getRequestsSent();
            else if (tab === "my-network")       res = await getMyNetwork();
            else if (tab === "suggestions")      res = await getConnectionSuggestions();

            const list = res?.data || res || [];
            setTabData((d) => ({ ...d, [tab]: Array.isArray(list) ? list : [] }));
        } catch {
            setErrors((e) => ({ ...e, [tab]: "Could not load data." }));
        } finally {
            setLoading((l) => ({ ...l, [tab]: false }));
        }
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        if (!tabData[activeTab]) fetchTab(activeTab);
    }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

    // Accept connection request
    const handleAccept = async (requestId) => {
        setActionLoading(requestId);
        try {
            await acceptConnectionRequest(requestId);
            // Remove from received list
            setTabData((d) => ({
                ...d,
                "requests-received": (d["requests-received"] || []).filter((c) => c.id !== requestId),
                "my-network": [], // Invalidate so it refreshes
            }));
        } catch (err) {
            alert(err?.message || "Could not accept request");
        } finally {
            setActionLoading(null);
        }
    };

    // Reject connection request
    const handleReject = async (requestId) => {
        setActionLoading(requestId);
        try {
            await rejectConnectionRequest(requestId);
            setTabData((d) => ({
                ...d,
                "requests-received": (d["requests-received"] || []).filter((c) => c.id !== requestId),
            }));
        } catch (err) {
            alert(err?.message || "Could not reject request");
        } finally {
            setActionLoading(null);
        }
    };

    // Send connection request from Suggestions
    const handleConnect = async (userId) => {
        setConnectLoading(userId);
        try {
            await sendConnectionRequest(userId);
            setConnectedSet((prev) => new Set([...prev, userId]));
            // Invalidate sent-requests tab so it refreshes
            setTabData((d) => ({ ...d, "requests-sent": undefined }));
        } catch (err) {
            if (err?.message?.includes("already")) {
                setConnectedSet((prev) => new Set([...prev, userId]));
            }
        } finally {
            setConnectLoading(null);
        }
    };

    const renderContent = () => {
        const isLoading = loading[activeTab];
        const error = errors[activeTab];
        const items = tabData[activeTab] || [];

        if (isLoading) {
            const compact = ["requests-received", "requests-sent"].includes(activeTab);
            return <>{[1, 2, 3].map((i) => <SkeletonCard key={i} compact={compact} />)}</>;
        }
        if (error) return (
            <EmptyState icon="⚠️" title="Something went wrong" subtitle={error}
                action={<button onClick={() => fetchTab(activeTab)} className="mt-4 px-5 py-2 bg-[#031D4E] text-white text-sm font-bold rounded-xl">Retry</button>}
            />
        );

        if (activeTab === "requests-received") {
            if (!items.length) return <EmptyState icon="📭" title="No pending requests" subtitle="You have no connection requests waiting for your response." />;
            return items.map((conn) => (
                <ReceivedCard key={conn.id} conn={conn} onAccept={handleAccept} onReject={handleReject} actionLoading={actionLoading} />
            ));
        }

        if (activeTab === "requests-sent") {
            if (!items.length) return <EmptyState icon="📤" title="No sent requests" subtitle="You haven't sent any connection requests yet." />;
            return items.map((conn) => <SentCard key={conn.id} conn={conn} />);
        }

        if (activeTab === "my-network") {
            if (!items.length) return (
                <EmptyState icon="🤝" title="Your network is empty" subtitle="Connect with people to grow your professional network."
                    action={<button onClick={() => setActiveTab("suggestions")} className="mt-4 px-5 py-2 bg-[#031D4E] text-white text-sm font-bold rounded-xl">Find People</button>}
                />
            );
            return items.map((conn) => (
                <NetworkCard key={conn.id} conn={conn} currentUserId={currentUserId} navigate={navigate} />
            ));
        }

        if (activeTab === "suggestions") {
            if (!items.length) return <EmptyState icon="✅" title="You know everyone!" subtitle="No new people to connect with right now." />;
            return items.map((user) => (
                <SuggestionCard key={user.id} user={user}
                    onConnect={handleConnect} connectLoading={connectLoading}
                    connected={connectedSet.has(user.id)} />
            ));
        }

        return null;
    };

    const compact = ["requests-received", "requests-sent"].includes(activeTab);

    return (
        <div className="bg-[#f5f7fb] min-h-screen">
            <Navbar isMyGronetters />

            <div className="max-w-[1300px] mx-auto p-5">

                {/* HEADER */}
                <div className="flex flex-col md:flex-row justify-between md:items-start gap-4 mb-6">

                    {/* Dropdown */}
                    <div className="relative">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
                            Professional Network
                        </p>
                        <div
                            onClick={() => setOpen(!open)}
                            className="flex items-center gap-2 bg-[#eff4ff] border border-[#BCC3E133] px-4 py-2.5 rounded-xl text-xl font-bold cursor-pointer max-w-fit hover:border-[#031D4E] transition-colors"
                        >
                            My Gronetters
                            <img src="/assets/icons/downarrow.png" alt="" className="w-4 opacity-60" />
                        </div>
                        {open && (
                            <div className="absolute mt-2 bg-white border border-gray-100 rounded-xl shadow-xl z-50 w-48 overflow-hidden">
                                <button
                                    onClick={() => { setOpen(false); navigate("/groups"); }}
                                    className="w-full flex items-center gap-2 px-4 py-3 text-sm font-semibold hover:bg-indigo-50 transition-colors"
                                >
                                    <img src="/assets/icons/members.png" className="w-4" alt="" />
                                    My Groups
                                </button>
                            </div>
                        )}
                        <p className="text-sm mt-2 text-gray-500 max-w-sm">
                            Manage your professional network and collaborative connections.
                        </p>
                    </div>

                    {/* Tabs */}
                    <div className="flex bg-[#eff4ff] rounded-xl text-sm font-semibold overflow-x-auto flex-shrink-0 border border-[#BCC3E133]">
                        {TABS.map((tab) => {
                            const count = tabData[tab.id]?.length;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`px-5 py-2.5 rounded-xl whitespace-nowrap transition-colors flex items-center gap-1.5
                                        ${activeTab === tab.id ? "bg-[#031d4e] text-white" : "text-gray-600 hover:bg-[#e0e7fd]"}`}
                                >
                                    {tab.label}
                                    {count > 0 && (
                                        <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold
                                            ${activeTab === tab.id ? "bg-white/20 text-white" : "bg-[#031D4E]/10 text-[#031D4E]"}`}>
                                            {count}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* CONTENT GRID */}
                <div className={`grid gap-4 ${compact ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"}`}>
                    {renderContent()}
                </div>

            </div>
        </div>
    );
}
