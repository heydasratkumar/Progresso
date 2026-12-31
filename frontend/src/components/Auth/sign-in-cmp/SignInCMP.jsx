
import { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
    Eye,
    EyeOff,
    ArrowRight,
    TrendingUp,
    AlertCircle,
    X
} from "lucide-react";

import {
    login,
    logout,
    setLoading
} from "../../../app/Features/AuthSlice/authSlice";

import api from "../../Api/Api.component";

const SignInCMP = () => {
    const { isLoading } = useSelector((state) => state.auth);

    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [apiError, setApiError] = useState("");

    const dispatch = useDispatch();

    const validate = () => {
        const nextErrors = {};
        const value = identifier.trim();

        if (!value) {
            nextErrors.identifier = "Username or email is required.";
        } else if (
            value.includes("@") &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        ) {
            nextErrors.identifier = "Enter a valid email address.";
        }

        if (!password) {
            nextErrors.password = "Password is required.";
        } else if (password.length < 6) {
            nextErrors.password =
                "Password must be at least 6 characters.";
        }

        setErrors(nextErrors);

        return Object.keys(nextErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (isLoading || !validate()) return;

        setApiError("");
        dispatch(setLoading(true));

        try {
            const res = await api.post("/auth/login", {
                identifier: identifier.trim(),
                password
            });

            if (res.data.success) {
                dispatch(login(res.data.data));
            } else {
                dispatch(logout());

                setApiError(
                    res.data.message ||
                    "Unable to sign in. Please try again."
                );
            }

        } catch (error) {
            console.error("LOGIN ERROR:", error);

            setApiError(
                error?.response?.data?.message ||
                error?.message ||
                "Something went wrong. Please try again."
            );

        } finally {
            dispatch(setLoading(false));
        }
    };

    return (
        <main className="min-h-screen flex items-center justify-center bg-[#171A19] px-5 py-12 font-['Poppins',sans-serif] text-[#EAEDE9]">

            {/* API Error Notification */}
            {apiError && (
                <div
                    className="fixed top-5 right-5 z-[99999] w-[calc(100%-2.5rem)] max-w-[380px] rounded-xl border border-[#653C3D] bg-[#292326] p-4 shadow-2xl"
                    role="alert"
                    aria-live="assertive"
                >
                    <div className="flex items-start gap-3">

                        <AlertCircle
                            size={21}
                            className="mt-0.5 shrink-0 text-[#E47770]"
                        />

                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-[#F4F5F2]">
                                Something went wrong
                            </p>

                            <p className="mt-1 break-words text-xs leading-5 text-[#B8AAA9]">
                                {apiError}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setApiError("")}
                            aria-label="Dismiss error"
                            className="shrink-0 rounded-md p-1 text-[#A5AAA5] transition hover:bg-white/10 hover:text-white"
                        >
                            <X size={17} />
                        </button>

                    </div>
                </div>
            )}

            <section
                className="w-full max-w-[400px]"
                aria-labelledby="signin-heading"
            >

                {/* Brand */}
                <Link
                    to="/"
                    className="mb-10 inline-flex items-center gap-2.5 group"
                >
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#78947C] text-[#172019] transition-colors group-hover:bg-[#8DA991]">
                        <TrendingUp size={19} strokeWidth={2.2} />
                    </span>

                    <span className="text-[19px] font-semibold tracking-[-0.6px] text-[#EDF0EB]">
                        Progresso
                    </span>
                </Link>

                {/* Heading */}
                <div className="mb-8">
                    <h1
                        id="signin-heading"
                        className="text-[28px] font-semibold tracking-[-1px] text-[#F0F2EE]"
                    >
                        Welcome back
                    </h1>

                    <p className="mt-2 text-[13px] leading-6 text-[#929A91]">
                        Sign in to continue managing your day.
                    </p>
                </div>

                {/* Form */}
                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-5"
                >

                    {/* Identifier */}
                    <div>
                        <label
                            htmlFor="identifier"
                            className="mb-2 block text-[13px] font-medium text-[#C9CEC7]"
                        >
                            Username or email
                        </label>

                        <input
                            id="identifier"
                            type="text"
                            name="identifier"
                            autoComplete="username"
                            placeholder="you@example.com"
                            value={identifier}
                            disabled={isLoading}
                            onChange={(e) => {
                                setIdentifier(e.target.value);

                                setErrors((prev) => ({
                                    ...prev,
                                    identifier: ""
                                }));
                            }}
                            aria-invalid={!!errors.identifier}
                            className={`h-[46px] w-full rounded-lg border bg-[#202522] px-3.5 text-[13px] text-[#EAEDE9] outline-none transition-all duration-200 placeholder:text-[#68716A] focus:bg-[#232A25] focus:border-[#78947C] focus:ring-2 focus:ring-[#78947C]/10 disabled:opacity-60 ${errors.identifier
                                    ? "border-[#CE7770]"
                                    : "border-[#353D37]"
                                }`}
                        />

                        {errors.identifier && (
                            <p
                                role="alert"
                                className="mt-2 text-xs text-[#E28A82]"
                            >
                                {errors.identifier}
                            </p>
                        )}
                    </div>

                    {/* Password */}
                    <div>
                        <div className="mb-2 flex items-center justify-between">
                            <label
                                htmlFor="password"
                                className="text-[13px] font-medium text-[#C9CEC7]"
                            >
                                Password
                            </label>

                            <Link
                                to="/forgot-password"
                                className="text-[12px] text-[#91AA95] transition-colors hover:text-[#B3C9B6]"
                            >
                                Forgot password?
                            </Link>
                        </div>

                        <div className="relative">
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                name="password"
                                autoComplete="current-password"
                                placeholder="Enter your password"
                                value={password}
                                disabled={isLoading}
                                minLength={6}
                                onChange={(e) => {
                                    setPassword(e.target.value);

                                    setErrors((prev) => ({
                                        ...prev,
                                        password: ""
                                    }));
                                }}
                                aria-invalid={!!errors.password}
                                className={`h-[46px] w-full rounded-lg border bg-[#202522] px-3.5 pr-12 text-[13px] text-[#EAEDE9] outline-none transition-all duration-200 placeholder:text-[#68716A] focus:bg-[#232A25] focus:border-[#78947C] focus:ring-2 focus:ring-[#78947C]/10 disabled:opacity-60 ${errors.password
                                        ? "border-[#CE7770]"
                                        : "border-[#353D37]"
                                    }`}
                            />

                            <button
                                type="button"
                                disabled={isLoading}
                                onClick={() =>
                                    setShowPassword((prev) => !prev)
                                }
                                aria-label={
                                    showPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#78847A] transition-colors hover:text-[#EAEDE9] disabled:opacity-50"
                            >
                                {showPassword ? (
                                    <EyeOff size={17} />
                                ) : (
                                    <Eye size={17} />
                                )}
                            </button>
                        </div>

                        {errors.password && (
                            <p
                                role="alert"
                                className="mt-2 text-xs text-[#E28A82]"
                            >
                                {errors.password}
                            </p>
                        )}
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="mt-2 flex h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#78947C] text-[13px] font-semibold text-[#172019] transition-all duration-200 hover:bg-[#8DA991] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isLoading ? "Signing in..." : "Sign in"}

                        {!isLoading && (
                            <ArrowRight size={16} />
                        )}
                    </button>

                </form>

                {/* Footer */}
                <p className="mt-8 text-center text-[13px] text-[#929A91]">
                    Don't have an account?{" "}
                    <Link
                        to="/sign-up"
                        className="font-medium text-[#A7BDA9] transition-colors hover:text-[#D0DFD1]"
                    >
                        Create account
                    </Link>
                </p>

            </section>
        </main>
    );
};

export default SignInCMP;
