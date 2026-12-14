export const POSTHOG_PROJECT_TOKEN = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;

/** PostHog must only run on the production Vercel deployment. */
export const isPostHogEnabled =
    process.env.NEXT_PUBLIC_VERCEL_ENV === "production" && Boolean(POSTHOG_PROJECT_TOKEN);

/** Public market report pages (`/research` and `/research/*`). Session replay stays off here. */
export function isReportPathname(pathname: string | null | undefined): boolean {
    const normalized = pathname?.trim().toLowerCase().replace(/\/+$/, "");
    if (!normalized) return false;
    return normalized === "/research" || normalized.startsWith("/research/");
}

type SessionReplayToggleClient = {
    config?: { disable_session_recording?: boolean };
    startSessionRecording: () => void;
    stopSessionRecording: () => void;
};

/** Keep PostHog session replay off on report pages across initial load and Next.js client navigations. */
export function syncSessionReplayForPathname(
    client: SessionReplayToggleClient,
    pathname: string | null | undefined,
): void {
    if (isReportPathname(pathname)) {
        if (!client.config?.disable_session_recording) {
            client.stopSessionRecording();
        }
        return;
    }
    if (client.config?.disable_session_recording) {
        client.startSessionRecording();
    }
}
