import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
    getMyGroups,
    getSuggestions,
    getMyPendingRequests,
    joinGroup,
    leaveGroup,
} from "../services/api";
import Navbar from "../components/Navbar/Navbar";

// ── Gradient covers ───────────────────────────────────
const GRADIENTS = [
    "from-[#031D4E] to-[#2563eb]",
    "from-[#7c3aed] to-[#a78bfa]",
    "from-[#0f766e] to-[#34d399]",
    "from-[#b45309] to-[#fbbf24]",
    "from-[#be185d] to-[#f472b6]",
    "from-[#1d4ed8] to-[#38bdf8]",
];

// ── Group Card ────────────────────────────────────────
function GroupCard({ group, index, isMember, onView, onJoin, onLeave, joinLoading }) {
    const gradient = GRADIENTS[index % GRADIENTS.length];
    const initials = (group.name || "G").slice(0, 2).toUpperCase();

    return (
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col">
            {/* Cover */}
            <div className={`h-[130px] bg-gradient-to-br ${gradient} flex items-center justify-center relative flex-shrink-0`}>
                <div className="text-white/20 text-7xl font-black select-none">{initials}</div>
                {group.type && (
                    <span className="absolute top-3 left-3 bg-white/20 backdrop-blur text-white text-xs font-bold px-2.5 py-1 rounded-full capitalize">
                        {group.type}
                    </span>
                )}
                {group.industry && (
                    <span className="absolute top-3 right-3 bg-black/20 backdrop-blur text-white text-xs px-2 py-1 rounded-full truncate max-w-[110px]">
                        {group.industry}
                    </span>
                )}
            </div>

            {/* Body */}
            <div className="p-4 flex flex-col flex-1">
                <h3 className="text-sm font-bold text-gray-900 leading-tight mb-1 truncate">
                    {group.name}
                </h3>
                <p className="text-xs text-gray-500 leading-relaxed line-clamp-2 flex-1">
                    {group.about || "No description available."}
                </p>

                {/* Status badge */}
                <div className="flex items-center gap-1.5 mt-2 mb-3">
                    <span className={`w-1.5 h-1.5 rounded-full ${group.status === "active" ? "bg-green-500" : "bg-gray-300"}`} />
                    <span className="text-xs text-gray-400 capitalize">{group.status || "active"}</span>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                    <button
                        onClick={() => onView(group.id)}
                        className="flex-1 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50 transition-colors"
                    >
                        View
                    </button>
                    <button
                        onClick={() => isMember ? onLeave(group.id) : onJoin(group.id)}
                        disabled={joinLoading === group.id}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all
                            ${joinLoading === group.id ? "opacity-50 cursor-not-allowed bg-gray-100 text-gray-400" :
                                isMember
                                    ? "bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-600 border border-gray-200"
                                    : "bg-[#031D4E] text-white hover:bg-[#1a3a8a]"}`}
                    >
                        {joinLoading === group.id ? (
                            <span className="flex items-center justify-center gap-1">
                                <svg className="animate-spin w-3 h-3" viewBox="0 0 24 24" fill="none">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                            </span>
                        ) : isMember ? "✓ Joined" : "+ Join"}
                    </button>
                </div>
            </div>
        </div>
    );
}

// ── Pending Request Card ──────────────────────────────
function PendingCard({ item, index }) {
    const group = item.group || item;
    const gradient = GRADIENTS[index % GRADIENTS.length];
    const initials = (group.name || "G").slice(0, 2).toUpperCase();

    return (
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm flex flex-col">
            <div className={`h-[100px] bg-gradient-to-br ${gradient} flex items-center justify-center`}>
                <div className="text-white/20 text-6xl font-black">{initials}</div>
            </div>
            <div className="p-4">
                <h3 className="text-sm font-bold text-gray-900 truncate">{group.name}</h3>
                <p className="text-xs text-gray-400 mt-0.5 capitalize">{group.type} · {group.industry}</p>
                <span className="inline-block mt-3 px-3 py-1 bg-yellow-50 text-yellow-700 border border-yellow-200 text-xs font-bold rounded-full">
                    ⏳ Pending Approval
                </span>
            </div>
        </div>
    );
}

// ── Skeleton Card ─────────────────────────────────────
function SkeletonCard() {
    return (
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm animate-pulse">
            <div className="h-[130px] bg-gray-200" />
            <div className="p-4 space-y-2">
                <div className="h-3.5 bg-gray-200 rounded w-2/3" />
                <div className="h-3 bg-gray-200 rounded w-full" />
                <div className="h-3 bg-gray-200 rounded w-4/5" />
                <div className="flex gap-2 mt-3">
                    <div className="h-8 bg-gray-200 rounded-xl flex-1" />
                    <div className="h-8 bg-gray-200 rounded-xl flex-1" />
                </div>
            </div>
        </div>
    );
}

// ── Empty State ───────────────────────────────────────
function EmptyState({ icon, title, subtitle, action }) {
    return (
        <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
            <div className="text-5xl mb-4">{icon}</div>
            <p className="text-gray-700 font-bold text-base">{title}</p>
            <p className="text-gray-400 text-sm mt-1 max-w-xs">{subtitle}</p>
            {action}
        </div>
    );
}

// ── Tab config ────────────────────────────────────────
const TABS = [
    { id: "my-groups", label: "My Groups" },
    { id: "suggestions", label: "Suggestions" },
    { id: "invitations", label: "Invitations" },
    { id: "sent-requests", label: "Sent Requests" },
];

// ── Main Component ────────────────────────────────────
export default function MyGroups() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("my-groups");
    const [data, setData] = useState({ "my-groups": [], suggestions: [], invitations: [], "sent-requests": [] });
    const [loading, setLoading] = useState({});
    const [errors, setErrors] = useState({});
    const [joinLoading, setJoinLoading] = useState(null); // groupId being joined/left
    const [dropdownOpen, setDropdownOpen] = useState(false);
    // Track membership locally so cards update instantly across tabs
    const [memberSet, setMemberSet] = useState(new Set());

    const fetchTab = useCallback(async (tab) => {
        if (loading[tab]) return;
        setLoading((l) => ({ ...l, [tab]: true }));
        setErrors((e) => ({ ...e, [tab]: null }));
        try {
            let result = [];
            if (tab === "my-groups") {
                const res = await getMyGroups();
                result = res?.data || res || [];
                // Populate memberSet from real data
                setMemberSet((prev) => {
                    const next = new Set(prev);
                    result.forEach((g) => next.add(g.id));
                    return next;
                });
            } else if (tab === "suggestions") {
                const res = await getSuggestions();
                result = res?.data || res || [];
            } else if (tab === "sent-requests") {
                const res = await getMyPendingRequests();
                result = res?.data || res || [];
            }
            // "invitations" has no backend endpoint yet — stays empty
            setData((d) => ({ ...d, [tab]: Array.isArray(result) ? result : [] }));
        } catch {
            setErrors((e) => ({ ...e, [tab]: "Could not load data." }));
        } finally {
            setLoading((l) => ({ ...l, [tab]: false }));
        }
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // Load the active tab when it changes (lazy loading)
    useEffect(() => {
        if (!data[activeTab]?.length && activeTab !== "invitations") {
            fetchTab(activeTab);
        }
    }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

    const handleView = (groupId) => {
        navigate(groupId ? `/group-detail/${groupId}` : "/group-detail");
    };

    const handleJoin = async (groupId) => {
        setJoinLoading(groupId);
        try {
            await joinGroup(groupId);
            setMemberSet((prev) => new Set([...prev, groupId]));
            // Refresh both tabs
            setData((d) => ({ ...d, "my-groups": [], suggestions: [] }));
        } catch (err) {
            if (err?.message === "Already joined") {
                setMemberSet((prev) => new Set([...prev, groupId]));
            }
        } finally {
            setJoinLoading(null);
        }
    };

    const handleLeave = async (groupId) => {
        setJoinLoading(groupId);
        try {
            await leaveGroup(groupId);
            setMemberSet((prev) => { const next = new Set(prev); next.delete(groupId); return next; });
            // Refresh both tabs
            setData((d) => ({ ...d, "my-groups": [], suggestions: [] }));
        } catch (err) {
            if (err?.message === "Not a member") {
                setMemberSet((prev) => { const next = new Set(prev); next.delete(groupId); return next; });
            }
        } finally {
            setJoinLoading(null);
        }
    };

    const renderContent = () => {
        const isLoading = loading[activeTab];
        const error = errors[activeTab];
        const items = data[activeTab] || [];

        if (isLoading) return <>{[1, 2, 3].map((i) => <SkeletonCard key={i} />)}</>;

        if (error) return (
            <EmptyState icon="⚠️" title="Something went wrong" subtitle={error}
                action={
                    <button onClick={() => fetchTab(activeTab)}
                        className="mt-4 px-5 py-2 bg-[#031D4E] text-white text-sm font-bold rounded-xl">
                        Retry
                    </button>
                }
            />
        );

        if (activeTab === "invitations") return (
            <EmptyState icon="📬" title="No invitations yet"
                subtitle="When someone invites you to a group, it will appear here." />
        );

        if (activeTab === "my-groups") {
            if (!items.length) return (
                <EmptyState icon="🏘️" title="You haven't joined any groups yet"
                    subtitle="Browse suggestions and join a community!"
                    action={
                        <button onClick={() => setActiveTab("suggestions")}
                            className="mt-4 px-5 py-2 bg-[#031D4E] text-white text-sm font-bold rounded-xl">
                            Browse Suggestions
                        </button>
                    }
                />
            );
            return items.map((group, i) => (
                <GroupCard key={group.id} group={group} index={i}
                    isMember={true}
                    onView={handleView} onJoin={handleJoin} onLeave={handleLeave}
                    joinLoading={joinLoading} />
            ));
        }

        if (activeTab === "suggestions") {
            if (!items.length) return (
                <EmptyState icon="✅" title="You're in all public groups!"
                    subtitle="No new groups to join right now." />
            );
            return items.map((group, i) => (
                <GroupCard key={group.id} group={group} index={i}
                    isMember={memberSet.has(group.id)}
                    onView={handleView} onJoin={handleJoin} onLeave={handleLeave}
                    joinLoading={joinLoading} />
            ));
        }

        if (activeTab === "sent-requests") {
            if (!items.length) return (
                <EmptyState icon="📤" title="No pending requests"
                    subtitle="You haven't sent any join requests that are awaiting approval." />
            );
            return items.map((item, i) => (
                <PendingCard key={item.memberId || i} item={item} index={i} />
            ));
        }

        return null;
    };

    return (
        <div className="bg-[#f5f7fb] min-h-screen">
            <Navbar />

            <div className="max-w-[1300px] mx-auto px-4 py-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6">

                    {/* Dropdown */}
                    <div className="relative">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
                            Professional Communities
                        </p>
                        <div
                            className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 bg-white rounded-xl text-lg font-bold cursor-pointer shadow-sm hover:border-[#031D4E] transition-colors max-w-fit"
                            onClick={() => setDropdownOpen((v) => !v)}
                        >
                            My Groups
                            <svg className={`w-4 h-4 text-gray-400 transition-transform ${dropdownOpen ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <polyline points="6 9 12 15 18 9" />
                            </svg>
                        </div>
                        {dropdownOpen && (
                            <div className="absolute mt-2 bg-white border border-gray-100 rounded-xl shadow-xl z-50 w-48 overflow-hidden">
                                <button
                                    className="w-full flex items-center gap-2 px-4 py-3 text-sm font-semibold hover:bg-indigo-50 transition-colors bg-[#fde2e0]"
                                    onClick={() => { setDropdownOpen(false); navigate("/my-gronetters"); }}
                                >
                                    <img src="/assets/icons/members.png" alt="members" className="w-4" />
                                    My Gronetters
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Tabs */}
                    <div className="flex bg-white border border-gray-200 rounded-xl overflow-x-auto shadow-sm">
                        {TABS.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`px-5 py-2.5 text-sm font-bold whitespace-nowrap transition-colors
                                    ${activeTab === tab.id
                                        ? "bg-[#031D4E] text-white rounded-xl"
                                        : "text-gray-500 hover:text-gray-900"
                                    }`}
                            >
                                {tab.label}
                                {tab.id === "my-groups" && memberSet.size > 0 && (
                                    <span className="ml-1.5 bg-white/20 text-xs px-1.5 py-0.5 rounded-full">
                                        {memberSet.size}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {renderContent()}
                    {/* Create card always visible in My Groups */}
                    {activeTab === "my-groups" && !loading["my-groups"] && (
                        <div
                            onClick={() => navigate("/create-group")}
                            className="border-2 border-dashed border-gray-300 rounded-2xl bg-white text-center p-6 cursor-pointer hover:border-[#031D4E] hover:bg-blue-50/30 transition-all duration-200 flex flex-col items-center justify-center min-h-[260px]"
                        >
                            <div className="w-12 h-12 flex items-center justify-center mx-auto rounded-xl bg-[#031D4E]/10 text-[#031D4E] text-2xl font-bold mb-3">+</div>
                            <h3 className="text-sm font-bold text-gray-900 mb-1">Create New Circle</h3>
                            <p className="text-xs text-gray-400 px-3">Start your own community</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}