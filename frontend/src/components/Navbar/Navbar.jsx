import { useState, useRef, useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../../app/Features/AuthSlice/authSlice";

import {
    House,
    Archive,
    Settings,
    LogOut,
    CircleUserRound,
    Menu,
    X,
    ChevronDown
} from "lucide-react";

import api from "../Api/Api.component";
import ErrorMessageCMP from "../ErrorMessageCMP/ErrorMessageCMP";

const navLinks = [
    { name: "Home", icon: House, path: "/dashboard" },
    { name: "Archived", icon: Archive, path: "/archived" },
    // { name: "Todos", icon: ListTodo, path: "/" },
];

const Navbar = () => {
    const dispatch = useDispatch();

    const [profileOpen, setProfileOpen] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [error, setError] = useState("");

    const profileRef = useRef(null);

    const { userData } = useSelector((state) => state.auth);
    const { todos = [] } = useSelector((state) => state.todoSlice);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                profileRef.current &&
                !profileRef.current.contains(event.target)
            ) {
                setProfileOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setProfileOpen(false);
                setMobileOpen(false);
            }
        };

        document.addEventListener("pointerdown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("pointerdown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    const handleLogout = async () => {
        try {
            const res = await api.post("/auth/logout");

            if (res.data.success) {
                dispatch(logout());
            }
        } catch (error) {
            setError(
                error.response?.data?.message ||
                error.message ||
                "Logout failed"
            );
        }
    };

    const closeMenus = () => {
        setProfileOpen(false);
        setMobileOpen(false);
    };

    const navLinkClasses = ({ isActive }) =>
        `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
            isActive
                ? "bg-[#35463B] text-[#D4E2D6]"
                : "text-[#A5ADA7] hover:bg-[#252D28] hover:text-white"
        }`;

    
    const categories = [
        ...new Set(todos.map((todo) => todo.category).filter(Boolean))
    ];

    const SidebarContent = () => (
        <>
            
            <Link
                to="/dashboard"
                onClick={closeMenus}
                className="flex shrink-0 items-center gap-3 px-2 py-3"
            >
                <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-[#29352F]">
                    <img
                        src="/favicon.svg"
                        alt=""
                        className="h-full w-full object-contain"
                    />
                </div>

                <span className="text-xl font-semibold tracking-tight text-[#F1F2ED]">
                    Progresso
                    <span className="text-[#91B49A]">.</span>
                </span>
            </Link>

            {/* Main Navigation */}
            <div className="mt-8 shrink-0">
                <p className="mb-3 px-4 text-xs font-semibold uppercase tracking-wider text-[#747F76]">
                    Menu
                </p>

                <div className="flex flex-col gap-1">
                    {navLinks.map(({ name, icon: Icon, path }) => (
                        <NavLink
                            key={path}
                            to={path}
                            onClick={closeMenus}
                            className={navLinkClasses}
                        >
                            <Icon size={19} strokeWidth={1.8} />
                            {name}
                        </NavLink>
                    ))}
                </div>
            </div>

            {/* Scrollable Categories */}
            <div className="mt-auto flex min-h-0 flex-1 flex-col pt-8">

                <div className="mb-3 shrink-0 border-t border-[#303A33] pt-5">
                    <p className="px-4 text-xs font-semibold uppercase tracking-wider text-[#747F76]">
                        Categories
                    </p>
                </div>

                <div
                    className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain px-2 pb-3
                    [scrollbar-width:thin]
                    [scrollbar-color:#39463E_transparent]"
                >
                    {categories.length > 0 ? (
                        categories.map((category) => {
                            const count = todos.filter(
                                (todo) => todo.category === category
                            ).length;

                            return (
                                <button
                                    key={category}
                                    type="button"
                                    className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-[#A5ADA7] transition-all duration-200 hover:bg-[#252D28] hover:text-[#EAEDE9]"
                                >
                                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#91B49A] transition-transform group-hover:scale-125" />

                                    <span className="flex-1 truncate capitalize">
                                        {category}
                                    </span>

                                    <span className="rounded-md px-2 py-0.5 text-[11px] font-medium tabular-nums text-[#91B49A]">
                                        {count}
                                    </span>
                                </button>
                            );
                        })
                    ) : (
                        <div className="rounded-xl border border-dashed border-[#39463E] px-3 py-4 text-center">
                            <p className="text-xs text-[#747F76]">
                                No categories yet
                            </p>

                            <p className="mt-1 text-[10px] text-[#59655D]">
                                Your categories will appear here.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Profile Section */}
            <div
                ref={profileRef}
                className="relative mt-4 shrink-0 border-t border-[#303A33] pt-4"
            >
                <button
                    type="button"
                    onClick={() => setProfileOpen((prev) => !prev)}
                    className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-[#252D28]"
                    aria-expanded={profileOpen}
                >
                    {userData?.profileImage?.url ? (
                        <img
                            src={userData.profileImage.url}
                            alt="User Profile"
                            className="h-10 w-10 rounded-full object-cover"
                        />
                    ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#53675A] bg-[#29352F]">
                            <CircleUserRound
                                size={23}
                                className="text-[#91B49A]"
                            />
                        </div>
                    )}

                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#F1F2ED]">
                            {userData?.fullName || "My Account"}
                        </p>

                        <p className="text-xs text-[#929D95]">
                            Manage account
                        </p>
                    </div>

                    <ChevronDown
                        size={17}
                        className={`text-[#A5ADA7] transition ${
                            profileOpen ? "rotate-180" : ""
                        }`}
                    />
                </button>

                {profileOpen && (
                    <div className="absolute bottom-full left-0 mb-2 w-full overflow-hidden rounded-xl border border-[#39463E] bg-[#222925] p-2 shadow-xl">
                        <Link
                            to="/settings"
                            onClick={closeMenus}
                            className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-[#C5CEC7] hover:bg-[#303B34]"
                        >
                            <Settings size={17} />
                            Settings
                        </Link>

                        <button
                            type="button"
                            onClick={() => {
                                closeMenus();
                                handleLogout();
                            }}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-[#D18B80] hover:bg-[#422D2A]"
                        >
                            <LogOut size={17} />
                            Logout
                        </button>
                    </div>
                )}
            </div>
        </>
    );

    return (
        <>
            <ErrorMessageCMP error={error} />

            {/* Desktop Sidebar */}
            <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 flex-col overflow-hidden border-r border-[#303A33] bg-[#171B19] p-4 md:flex">
                <SidebarContent />
            </aside>

            {/* Mobile Header */}
            <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-[#303A33] bg-[#171B19] px-5 md:hidden">
                <Link
                    to="/dashboard"
                    className="text-xl font-semibold text-[#F1F2ED]"
                >
                    Progresso<span className="text-[#91B49A]">.</span>
                </Link>

                <button
                    type="button"
                    onClick={() => setMobileOpen((prev) => !prev)}
                    className="rounded-lg p-2 text-[#A5ADA7] hover:bg-[#252D28]"
                    aria-label="Toggle navigation"
                >
                    {mobileOpen ? <X size={23} /> : <Menu size={23} />}
                </button>
            </header>

            {/* Mobile Sidebar */}
            {mobileOpen && (
                <>
                    <div
                        className="fixed inset-0 z-40 bg-black/50 md:hidden"
                        onClick={() => setMobileOpen(false)}
                    />

                    <aside className="fixed left-0 top-0 z-50 flex h-screen w-72 flex-col overflow-hidden border-r border-[#303A33] bg-[#171B19] p-4 md:hidden">

                        <div className="mb-4 flex shrink-0 justify-end">
                            <button
                                type="button"
                                onClick={() => setMobileOpen(false)}
                                className="rounded-lg p-2 text-[#A5ADA7]"
                                aria-label="Close navigation"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <SidebarContent />
                    </aside>
                </>
            )}
        </>
    );
};

export default Navbar;
