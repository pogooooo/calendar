"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/i18n/useT";
import { usePickTheme } from "@/styles/themed";
import { updateNoticeThemes } from "./UpdateNoticeTheme.styles";

const CURRENT_BUILD = process.env.NEXT_PUBLIC_WEB_BUILD_ID;
const CHECK_INTERVAL = 5 * 60 * 1000;

export default function WebUpdateNotice() {
    const S = usePickTheme(updateNoticeThemes);
    const { update } = useT();
    const [pendingBuild, setPendingBuild] = useState<string | null>(null);
    const dismissedBuild = useRef<string | null>(null);

    useEffect(() => {
        if (!CURRENT_BUILD) return;
        let controller: AbortController | null = null;

        async function check() {
            if (controller || document.visibilityState !== "visible") return;
            const request = new AbortController();
            controller = request;
            try {
                const response = await fetch("/BUILD_ID", { cache: "no-store", signal: request.signal });
                if (!response.ok) return;
                const build = (await response.text()).trim();
                if (request.signal.aborted || !/^[a-z0-9_-]{8,64}$/i.test(build)) return;
                setPendingBuild(build !== CURRENT_BUILD && build !== dismissedBuild.current ? build : null);
            } catch {
                // A network failure does not erase an update already confirmed by the server.
            } finally {
                controller = null;
            }
        }

        void check();
        const interval = window.setInterval(check, CHECK_INTERVAL);
        window.addEventListener("focus", check);
        window.addEventListener("online", check);
        document.addEventListener("visibilitychange", check);

        return () => {
            controller?.abort();
            window.clearInterval(interval);
            window.removeEventListener("focus", check);
            window.removeEventListener("online", check);
            document.removeEventListener("visibilitychange", check);
        };
    }, []);

    if (!pendingBuild) return null;

    return (
        <S.Panel>
            <S.Corner aria-hidden="true" />
            <div role="status">
                <S.Head><S.Label>{update.title}</S.Label></S.Head>
                <S.Desc>{update.webReady}</S.Desc>
            </div>
            <S.Row>
                <S.GhostBtn type="button" onClick={() => {
                    dismissedBuild.current = pendingBuild;
                    setPendingBuild(null);
                }}>{update.later}</S.GhostBtn>
                <S.PrimaryBtn type="button" onClick={() => window.location.reload()}>{update.reload}</S.PrimaryBtn>
            </S.Row>
        </S.Panel>
    );
}
