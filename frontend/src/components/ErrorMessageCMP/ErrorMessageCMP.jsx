import { useEffect, useRef, useState } from "react";
import { AlertCircle, X } from "lucide-react";

const ErrorMessageCMP = ({
    error,
    onClose,
    duration = 2500,
}) => {
    const [isVisible, setIsVisible] = useState(false);
    const onCloseRef = useRef(onClose);

    // Keep the latest callback without restarting the notification timer.
    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        if (!error) {
            setIsVisible(false);
            return;
        }

        setIsVisible(true);

        let closeTimer;

        const timer = setTimeout(() => {
            setIsVisible(false);

            closeTimer = setTimeout(() => {
                onCloseRef.current?.();
            }, 300);
        }, duration);

        return () => {
            clearTimeout(timer);
            clearTimeout(closeTimer);
        };
    }, [error, duration]);

    const handleClose = () => {
        setIsVisible(false);

        setTimeout(() => {
            onCloseRef.current?.();
        }, 250);
    };

    if (!error) return null;

    const errorMessage =
        typeof error === "string"
            ? error
            : error?.message || "Something went wrong. Please try again.";

    return (
        <div
            className={`fixed right-4 top-4 z-[9999] w-[calc(100%-2rem)] max-w-[380px] transition-all duration-300 ease-out sm:right-6 sm:top-6 ${
                isVisible
                    ? "translate-y-0 opacity-100"
                    : "-translate-y-5 opacity-0 pointer-events-none"
            }`}
            role="alert"
            aria-live="assertive"
        >
            <div className="flex items-start gap-3 rounded-xl border border-[#653C3D] bg-[#292326] p-4 shadow-xl shadow-black/20">
                <div className="mt-0.5 shrink-0">
                    <AlertCircle
                        size={21}
                        className="text-[#E47770]"
                    />
                </div>

                <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#F4F5F2]">
                        Something went wrong
                    </p>

                    <p className="mt-1 break-words text-xs leading-5 text-[#B8AAA9]">
                        {errorMessage}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleClose}
                    aria-label="Dismiss notification"
                    className="shrink-0 rounded-md p-1 text-[#A5AAA5] transition hover:bg-white/10 hover:text-white"
                >
                    <X size={17} />
                </button>
            </div>
        </div>
    );
};

export default ErrorMessageCMP;