"use client";

import { useEffect, type PropsWithChildren } from "react";
import { usePathname, useRouter } from "next/navigation";
import posthog from "posthog-js";
import { RouterProvider } from "react-aria-components";
import { isPostHogEnabled, syncSessionReplayForPathname } from "@/lib/posthog-config";

declare module "react-aria-components" {
    interface RouterConfig {
        routerOptions: NonNullable<Parameters<ReturnType<typeof useRouter>["push"]>[1]>;
    }
}

export const RouteProvider = ({ children }: PropsWithChildren) => {
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        if (!isPostHogEnabled) return;
        syncSessionReplayForPathname(posthog, pathname);
    }, [pathname]);

    return <RouterProvider navigate={router.push}>{children}</RouterProvider>;
};
