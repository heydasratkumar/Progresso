
import { Link } from "react-router-dom";
import { ArrowLeft, House, SearchX } from "lucide-react";

const NotFoundCMP = () => {
  return (
    <main className="flex min-h-[85vh] items-center justify-center bg-[#171B19] px-5 py-16 text-[#F1F2ED]">
      <section className="w-full max-w-xl text-center">

        {/* Illustration */}
        <div className="relative mx-auto mb-8 flex h-48 w-48 items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-[#91B49A]/5 blur-2xl" />

          <div className="relative flex h-40 w-40 items-center justify-center rounded-[2.5rem] border border-[#39463E] bg-[#222925] shadow-2xl shadow-black/20">
            <SearchX
              size={76}
              strokeWidth={1.1}
              className="text-[#91B49A]"
            />

            <span className="absolute -right-3 -top-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#53675A] bg-[#35463B] text-sm font-bold text-[#D4E2D6]">
              ?
            </span>
          </div>
        </div>

        {/* 404 */}
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-[#91B49A]">
          Error 404
        </p>

        {/* Heading */}
        <h1 className="mb-4 text-4xl font-bold tracking-tight text-[#F1F2ED] sm:text-5xl">
          Well, this is awkward.
        </h1>

        {/* Description */}
        <p className="mx-auto mb-9 max-w-md text-base leading-7 text-[#A5ADA7]">
          Looks like you've wandered off track. The page you're
          looking for doesn't exist, may have been moved, or
          has taken a little break.
        </p>

        {/* Actions */}
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">

          <Link
            to="/"
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#91B49A] px-6 py-3.5 text-sm font-semibold text-[#171B19] transition-all duration-200 hover:bg-[#A8C4AE] hover:shadow-lg hover:shadow-[#91B49A]/10 sm:w-auto"
          >
            <House size={17} />
            Back to Dashboard
          </Link>

          <button
            type="button"
            onClick={() => window.history.back()}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#39463E] px-6 py-3.5 text-sm font-medium text-[#C5CEC7] transition hover:border-[#53675A] hover:bg-[#252D28] sm:w-auto"
          >
            <ArrowLeft size={17} />
            Go Back
          </button>

        </div>

        {/* Footer */}
        <div className="mt-16 border-t border-[#303A33] pt-6">
          <p className="text-sm text-[#68756C]">
            Lost your way? Don't worry, let's get you back on track.
          </p>

          <p className="mt-3 text-sm font-semibold tracking-wide text-[#91B49A]">
            Progresso<span className="text-[#68756C]">.</span>
          </p>
        </div>

      </section>
    </main>
  );
};

export default NotFoundCMP;
