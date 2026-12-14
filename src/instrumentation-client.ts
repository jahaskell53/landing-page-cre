import posthog from "posthog-js";
import { isPostHogEnabled, isReportPathname, POSTHOG_PROJECT_TOKEN } from "@/lib/posthog-config";

if (isPostHogEnabled && POSTHOG_PROJECT_TOKEN) {
    const disableSessionRecording =
        typeof window !== "undefined" && isReportPathname(window.location.pathname);

    posthog.init(POSTHOG_PROJECT_TOKEN, {
        api_host: "/ph",
        ui_host: "https://us.posthog.com",
        defaults: "2026-05-30",
        capture_exceptions: true,
        debug: false,
        ...(disableSessionRecording ? { disable_session_recording: true } : {}),
    });
}
