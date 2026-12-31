
import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, ArrowRight, TrendingUp } from "lucide-react";
import ErrorMessageCMP from "../../ErrorMessageCMP/ErrorMessageCMP";
import api from "../../Api/Api.component";
import { useDispatch } from "react-redux";
import { login, logout } from "../../../app/Features/AuthSlice/authSlice";

const SignUpCMP = () => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    fullName: "",
    password: "",
    bio: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const dispatch = useDispatch()

  const closeError = () => {
    setApiError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: ""
    }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!formData.username.trim()) {
      nextErrors.username = "Username is required.";
    }

    if (!formData.email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!formData.fullName.trim()) {
      nextErrors.fullName = "Full name is required.";
    }

    if (!formData.password) {
      nextErrors.password = "Password is required.";
    } else if (formData.password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    try {
      const res = await api.post("/auth/register",
        formData
      );

      if (res.data.success) {
        const res = await api.post("/auth/login", {
          identifier: formData.email,
          password: formData.password
        });


        if (res.data.success) {
          dispatch(login(res.data.data))
        }
      } else {
        dispatch(logout())
      }

    } catch (error) {
      setApiError(error?.response.data.message)
     
    }


  };

  const inputClass = (field, extra = "") => `
        h-[46px] w-full rounded-lg border bg-[#202522]
        px-3.5 text-[13px] text-[#EAEDE9]
        outline-none transition-all duration-200
        placeholder:text-[#68716A]
        focus:bg-[#232A25] focus:border-[#78947C]
        focus:ring-2 focus:ring-[#78947C]/10
        ${errors[field] ? "border-[#CE7770]" : "border-[#353D37]"}
        ${extra}
    `;

  const renderError = (field) => (
    errors[field] && (
      <p
        id={`${field}-error`}
        role="alert"
        className="mt-2 text-xs text-[#E28A82]"
      >
        {errors[field]}
      </p>
    )
  );

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#171A19] px-5 py-10 font-['Poppins',sans-serif] text-[#EAEDE9]">

      <ErrorMessageCMP
        error={apiError}
        onClose={closeError}
        duration={2500}
      />

      <section
        className="w-full max-w-[400px]"
        aria-labelledby="signup-heading"
      >

        {/* Brand */}
        <Link
          to="/"
          className="mb-9 inline-flex items-center gap-2.5 group"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#78947C] text-[#172019] transition-colors group-hover:bg-[#8DA991]">
            <TrendingUp size={19} strokeWidth={2.2} />
          </span>

          <span className="text-[19px] font-semibold tracking-[-0.6px] text-[#EDF0EB]">
            Progresso
          </span>
        </Link>

        {/* Heading */}
        <div className="mb-7">
          <h1
            id="signup-heading"
            className="text-[28px] font-semibold tracking-[-1px] text-[#F0F2EE]"
          >
            Create your account
          </h1>

          <p className="mt-2 text-[13px] leading-6 text-[#929A91]">
            Get started and make room for what matters.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4"
        >

          {/* Full Name */}
          <div>
            <label
              htmlFor="fullName"
              className="mb-2 block text-[13px] font-medium text-[#C9CEC7]"
            >
              Full name
            </label>

            <input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              placeholder="Your full name"
              value={formData.fullName}
              onChange={handleChange}
              aria-invalid={!!errors.fullName}
              aria-describedby={
                errors.fullName ? "fullName-error" : undefined
              }
              className={inputClass("fullName")}
            />

            {renderError("fullName")}
          </div>


          <div>
            <label
              htmlFor="username"
              className="mb-2 block text-[13px] font-medium text-[#C9CEC7]"
            >
              Username
            </label>

            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              placeholder="Choose a username"
              value={formData.username}
              onChange={handleChange}
              aria-invalid={!!errors.username}
              aria-describedby={
                errors.username ? "username-error" : undefined
              }
              className={inputClass("username")}
            />

            {renderError("username")}
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-[13px] font-medium text-[#C9CEC7]"
            >
              Email address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              aria-invalid={!!errors.email}
              aria-describedby={
                errors.email ? "email-error" : undefined
              }
              className={inputClass("email")}
            />

            {renderError("email")}
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-[13px] font-medium text-[#C9CEC7]"
            >
              Password
            </label>

            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                minLength={6}
                aria-invalid={!!errors.password}
                aria-describedby={
                  errors.password ? "password-error" : undefined
                }
                className={inputClass("password", "pr-12")}
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#78847A] transition-colors hover:text-[#EAEDE9]"
              >
                {showPassword ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </button>
            </div>

            {renderError("password")}
          </div>

          {/* Bio */}

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="bio"
                className="text-[13px] font-medium text-[#C9CEC7]"
              >
                Profile bio
                <span className="ml-1.5 text-[#78847A] font-normal">
                  (Optional)
                </span>
              </label>

            </div>

            <textarea
              id="bio"
              name="bio"
              rows={3}
              maxLength={150}
              placeholder="Write a little about yourself..."
              value={formData.bio}
              onChange={handleChange}
              className="w-full resize-none rounded-lg border border-[#353D37] bg-[#202522] px-3.5 py-3 text-[13px] text-[#EAEDE9] outline-none transition-all duration-200 placeholder:text-[#68716A] focus:border-[#78947C] focus:bg-[#232A25] focus:ring-2 focus:ring-[#78947C]/10"
            />

            <p className="mt-2 text-[11px] leading-5 text-[#78847A]">
              This will appear on your public profile and be visible to everyone.
            </p>
          </div>


          {/* Submit */}
          <button
            type="submit"
            className="mt-2 flex h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#78947C] text-[13px] font-semibold text-[#172019] transition-all duration-200 hover:bg-[#8DA991] active:scale-[0.99]"
          >
            Create account
            <ArrowRight size={16} />
          </button>

        </form>

        {/* Footer */}
        <p className="mt-7 text-center text-[13px] text-[#929A91]">
          Already have an account?{" "}
          <Link
            to="/sign-in"
            className="font-medium text-[#A7BDA9] transition-colors hover:text-[#D0DFD1]"
          >
            Sign in
          </Link>
        </p>

        <div className="mt-10 border-t border-[#303731] pt-5 text-center">
          <p className="text-[11px] tracking-wide text-[#69736B]">
            Make room for what matters.
          </p>
        </div>

      </section>
    </main>
  );
};

export default SignUpCMP;
