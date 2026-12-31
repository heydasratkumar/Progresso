import { useSelector, useDispatch } from "react-redux";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../Api/Api.component";
import { login, logout } from "../../app/Features/AuthSlice/authSlice";

import {
    UserRound,
    LockKeyhole,
    Camera,
    Save,
    Sun,
    Moon,
    Monitor,
    Trash2,
    AlertTriangle,
    Eye,
    EyeOff
} from "lucide-react";

const inputClass =
    "w-full rounded-xl border border-[#39463E] bg-[#171A19] px-4 py-3 text-sm text-white outline-none placeholder:text-[#687168] focus:border-[#91B49A]";

const labelClass =
    "mb-2 block text-sm font-medium text-[#D8DED7]";

const Section = ({ icon: Icon, title, description, children }) => (
    <section className="rounded-2xl border border-[#303731] bg-[#1D2420] p-5 sm:p-7">
        <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-[#29352F] p-3">
                <Icon size={21} className="text-[#91B49A]" />
            </div>

            <div>
                <h2 className="font-semibold">{title}</h2>
                <p className="mt-1 text-xs text-[#929A91]">
                    {description}
                </p>
            </div>
        </div>

        {children}
    </section>
);

const Setting = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const { userData } = useSelector((state) => state.auth);

    const [profile, setProfile] = useState({
        fullName: "",
        username: "",
        email: "",
        bio: ""
    });

    const [preview, setPreview] = useState("");

    const [password, setPassword] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const [showPassword, setShowPassword] = useState({});

    const [theme, setTheme] = useState("dark");

    const [deleteText, setDeleteText] = useState("");

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("success");

    const [loading, setLoading] = useState({
        profile: false,
        image: false,
        password: false,
        theme: false,
        delete: false
    });

    const buttonClass =
        "flex items-center justify-center gap-2 rounded-xl bg-[#91B49A] px-5 py-3 text-sm font-semibold text-[#171B19] transition hover:bg-[#A5C5AD] disabled:cursor-not-allowed disabled:opacity-50";

    const themes = [
        { value: "light", label: "Light", icon: Sun },
        { value: "dark", label: "Dark", icon: Moon },
        { value: "system", label: "System", icon: Monitor }
    ];

    const passwordFields = [
        { name: "oldPassword", label: "Current Password" },
        { name: "newPassword", label: "New Password" },
        { name: "confirmPassword", label: "Confirm Password" }
    ];

    // Load user data from Redux
    useEffect(() => {
        if (!userData) return;

        setProfile({
            fullName: userData.fullName || "",
            username: userData.username || "",
            email: userData.email || "",
            bio: userData.bio || ""
        });

        setTheme(userData.preferences?.theme || "dark");
    }, [userData]);

    // Display messages
    const showMessage = (text, type = "success") => {
        setMessage(text);
        setMessageType(type);
    };

    // Profile input changes
    const handleProfileChange = (e) => {
        const { name, value } = e.target;

        setProfile((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Save profile
    const handleProfileSubmit = async (e) => {
        e.preventDefault();

        setLoading((prev) => ({ ...prev, profile: true }));
        setMessage("");

        try {
            const response = await api.patch(
                "/user/u/update-profile",
                profile
            );

            const updatedUser = response.data.data;

            dispatch(login(updatedUser));

            showMessage(
                response.data.message || "Profile updated successfully."
            );
        } catch (error) {
            showMessage(
                error.response?.data?.message || "Unable to update profile.",
                "error"
            );
        } finally {
            setLoading((prev) => ({ ...prev, profile: false }));
        }
    };

    // Upload profile image
    const handleImageChange = async (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            showMessage("Please select a valid image.", "error");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showMessage("Image size must be less than 5MB.", "error");
            e.target.value = "";
            return;
        }

        const imagePreview = URL.createObjectURL(file);

        setPreview(imagePreview);
        setLoading((prev) => ({ ...prev, image: true }));
        setMessage("");

        try {
            const formData = new FormData();
            formData.append("profileImage", file);

            const response = await api.patch(
                "/user/u/update-profile",
                formData
            );

            const updatedUser = response.data.data;

            dispatch(login(updatedUser));

            setPreview("");

            showMessage(
                response.data.message || "Profile picture updated successfully."
            );
        } catch (error) {
            setPreview("");
            showMessage(
                error.response?.data?.message || "Image upload failed.",
                "error"
            );
        } finally {
            URL.revokeObjectURL(imagePreview);
            setLoading((prev) => ({ ...prev, image: false }));
            e.target.value = "";
        }
    };

    // Password input changes
    const handlePasswordChange = (e) => {
        const { name, value } = e.target;

        setPassword((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Update password
    const handlePasswordSubmit = async (e) => {
        e.preventDefault();

        if (password.newPassword !== password.confirmPassword) {
            showMessage("Passwords do not match.", "error");
            return;
        }

        setLoading((prev) => ({ ...prev, password: true }));
        setMessage("");

        try {
            const response = await api.patch(
                "/user/u/change-password",
                password
            );

            setPassword({
                oldPassword: "",
                newPassword: "",
                confirmPassword: ""
            });

            showMessage(
                response.data.message || "Password updated successfully."
            );
        } catch (error) {
            showMessage(
                error.response?.data?.message || "Unable to update password.",
                "error"
            );
        } finally {
            setLoading((prev) => ({ ...prev, password: false }));
        }
    };

    // Save theme
    const handleThemeSubmit = async () => {
        setLoading((prev) => ({ ...prev, theme: true }));
        setMessage("");

        try {
            const response = await api.patch(
                "/user/u/change-theme",
                { theme }
            );

            if (response.data.data) {
                dispatch(login(response.data.data));
            }

            showMessage(
                response.data.message || "Theme updated successfully."
            );
        } catch (error) {
            showMessage(
                error.response?.data?.message || "Unable to update theme.",
                "error"
            );
        } finally {
            setLoading((prev) => ({ ...prev, theme: false }));
        }
    };

    // Delete account
    const handleDeleteAccount = async () => {
        if (deleteText !== "DELETE") return;

        setLoading((prev) => ({ ...prev, delete: true }));
        setMessage("");

        try {
            const response = await api.delete("/user/d/profile");

            dispatch(logout());

            navigate("/sign-in", { replace: true });
        } catch (error) {
            showMessage(
                error.response?.data?.message || "Unable to delete account.",
                "error"
            );

            setLoading((prev) => ({ ...prev, delete: false }));
        }
    };

    return (
        <div className="min-h-screen bg-[#171A19] px-4 py-8 text-[#EAEDE9] sm:px-8 lg:px-10">
            <div className="mx-auto max-w-4xl">

                {/* HEADER */}
                <div className="mb-8">
                    <p className="mb-2 text-sm font-medium text-[#91B49A]">
                        PREFERENCES
                    </p>

                    <h1 className="text-3xl font-semibold">
                        Settings
                    </h1>

                    <p className="mt-2 text-sm text-[#929A91]">
                        Manage your account and preferences.
                    </p>
                </div>

                {/* MESSAGE */}
                {message && (
                    <div
                        className={`mb-5 rounded-xl border p-4 text-sm ${
                            messageType === "error"
                                ? "border-red-900 bg-red-950/30 text-red-300"
                                : "border-[#53675A] bg-[#29352F] text-[#D4E2D6]"
                        }`}
                    >
                        {message}
                    </div>
                )}

                <div className="space-y-6">

                    {/* PROFILE */}
                    <Section
                        icon={UserRound}
                        title="Profile Information"
                        description="Update your personal information and profile picture."
                    >
                        <form onSubmit={handleProfileSubmit} className="space-y-5">

                            <div className="flex flex-wrap items-center gap-5">

                                <div className="h-20 w-20 overflow-hidden rounded-full border-2 border-[#53675A] bg-[#29352F]">
                                    <img
                                        src={
                                            preview ||
                                            userData?.profileImage?.url ||
                                            "/default-avatar.png"
                                        }
                                        alt="Profile"
                                        className="h-full w-full object-cover"
                                    />
                                </div>

                                <div>
                                    <button
                                        type="button"
                                        disabled={loading.image}
                                        onClick={() => fileInputRef.current?.click()}
                                        className="flex items-center gap-2 rounded-xl border border-[#53675A] px-4 py-2.5 text-sm hover:bg-[#29352F] disabled:opacity-50"
                                    >
                                        <Camera size={17} />
                                        {loading.image ? "Uploading..." : "Change Picture"}
                                    </button>

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="hidden"
                                    />

                                    <p className="mt-2 text-xs text-[#747F76]">
                                        Maximum image size: 5MB.
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                {[
                                    ["fullName", "Full Name"],
                                    ["username", "Username"]
                                ].map(([name, label]) => (
                                    <div key={name}>
                                        <label className={labelClass}>
                                            {label}
                                        </label>

                                        <input
                                            name={name}
                                            value={profile[name]}
                                            onChange={handleProfileChange}
                                            maxLength={name === "username" ? 30 : undefined}
                                            placeholder={label}
                                            className={inputClass}
                                        />
                                    </div>
                                ))}
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    name="email"
                                    value={profile.email}
                                    onChange={handleProfileChange}
                                    placeholder="Email address"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Bio
                                </label>

                                <textarea
                                    name="bio"
                                    value={profile.bio}
                                    onChange={handleProfileChange}
                                    maxLength={150}
                                    rows={3}
                                    placeholder="Tell us something about yourself..."
                                    className={`${inputClass} resize-none`}
                                />

                                <p className="mt-1 text-right text-xs text-[#747F76]">
                                    {profile.bio.length}/150
                                </p>
                            </div>

                            <div className="flex justify-end border-t border-[#303731] pt-5">
                                <button
                                    type="submit"
                                    disabled={loading.profile}
                                    className={buttonClass}
                                >
                                    <Save size={17} />
                                    {loading.profile ? "Saving..." : "Save Profile"}
                                </button>
                            </div>
                        </form>
                    </Section>

                    {/* PASSWORD */}
                    <Section
                        icon={LockKeyhole}
                        title="Change Password"
                        description="Keep your account secure with a strong password."
                    >
                        <form onSubmit={handlePasswordSubmit} className="space-y-5">

                            {passwordFields.map(({ name, label }) => (
                                <div key={name}>
                                    <label className={labelClass}>
                                        {label}
                                    </label>

                                    <div className="relative">
                                        <input
                                            type={showPassword[name] ? "text" : "password"}
                                            name={name}
                                            value={password[name]}
                                            onChange={handlePasswordChange}
                                            required
                                            placeholder={`Enter ${label.toLowerCase()}`}
                                            className={`${inputClass} pr-12`}
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPassword((prev) => ({
                                                    ...prev,
                                                    [name]: !prev[name]
                                                }))
                                            }
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#929A91]"
                                        >
                                            {showPassword[name]
                                                ? <EyeOff size={18} />
                                                : <Eye size={18} />
                                            }
                                        </button>
                                    </div>
                                </div>
                            ))}

                            <div className="flex justify-end border-t border-[#303731] pt-5">
                                <button
                                    type="submit"
                                    disabled={loading.password}
                                    className={buttonClass}
                                >
                                    <LockKeyhole size={17} />
                                    {loading.password ? "Updating..." : "Update Password"}
                                </button>
                            </div>
                        </form>
                    </Section>

                    {/* APPEARANCE */}
                    <Section
                        icon={Sun}
                        title="Appearance"
                        description="Choose your preferred application theme."
                    >
                        <div className="grid gap-3 sm:grid-cols-3">
                            {themes.map(({ value, label, icon: Icon }) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => setTheme(value)}
                                    className={`rounded-xl border p-5 text-left transition ${
                                        theme === value
                                            ? "border-[#91B49A] bg-[#29352F]"
                                            : "border-[#39463E] bg-[#171A19] hover:border-[#53675A]"
                                    }`}
                                >
                                    <Icon size={24} className="text-[#91B49A]" />

                                    <h3 className="mt-3 font-semibold">
                                        {label}
                                    </h3>

                                    <p className="mt-1 text-xs text-[#929A91]">
                                        {value === "system"
                                            ? "Follow device settings"
                                            : value === "dark"
                                                ? "Easy on the eyes"
                                                : "Bright and clean"}
                                    </p>

                                    {theme === value && (
                                        <p className="mt-3 text-xs text-[#91B49A]">
                                            ✓ Selected
                                        </p>
                                    )}
                                </button>
                            ))}
                        </div>

                        <div className="mt-5 flex justify-end border-t border-[#303731] pt-5">
                            <button
                                type="button"
                                onClick={handleThemeSubmit}
                                disabled={loading.theme}
                                className={buttonClass}
                            >
                                <Save size={17} />
                                {loading.theme ? "Saving..." : "Save Theme"}
                            </button>
                        </div>
                    </Section>

                    {/* DANGER ZONE */}
                    <Section
                        icon={AlertTriangle}
                        title="Danger Zone"
                        description="Permanently delete your account."
                    >
                        <div className="rounded-xl border border-red-900/40 bg-red-950/20 p-5">

                            <div className="flex items-start gap-3">
                                <AlertTriangle
                                    size={20}
                                    className="mt-1 shrink-0 text-red-400"
                                />

                                <div>
                                    <h3 className="font-semibold text-red-400">
                                        Delete Account
                                    </h3>

                                    <p className="mt-2 text-sm leading-6 text-[#929A91]">
                                        This action permanently removes your profile,
                                        todos, and account information. It cannot be undone.
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5">
                                <label className={labelClass}>
                                    Type DELETE to confirm
                                </label>

                                <input
                                    value={deleteText}
                                    onChange={(e) => setDeleteText(e.target.value)}
                                    placeholder="DELETE"
                                    className={inputClass}
                                />
                            </div>

                            <button
                                type="button"
                                disabled={deleteText !== "DELETE" || loading.delete}
                                onClick={handleDeleteAccount}
                                className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <Trash2 size={17} />
                                {loading.delete ? "Deleting..." : "Permanently Delete Account"}
                            </button>
                        </div>
                    </Section>

                </div>
            </div>
        </div>
    );
};

export default Setting;