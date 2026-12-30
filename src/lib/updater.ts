"use client";

import type { Update } from "@tauri-apps/plugin-updater";
import { isDesktopShell } from "@/lib/platform";

/**
 * 데스크톱 앱의 업데이트 확인 — 한 곳에서.
 *
 * 예전에는 UpdateNotice 가 켜질 때 한 번 조용히 확인하고 끝이었다. 못 찾거나 실패하면
 * 아무 말도 없어서, 사용자는 "자동 업데이트가 안 되는 건 원래 그런가" 하고 넘겼다.
 * 이제 설정에서 손으로도 확인할 수 있고, 결과(최신이다·새 버전이 있다·실패했다)를 말로 돌려준다.
 * 새 버전을 찾으면 창 어디에 있든 UpdateNotice 가 받도록 이벤트로 알린다.
 */

export const UPDATE_FOUND_EVENT = "cronos:update-found";
export type UpdateFound = { update: FoundUpdate; manual: boolean };

export type FoundUpdate = Update;

export type UpdateCheckResult =
    | { status: "available"; update: FoundUpdate }
    | { status: "latest" }
    | { status: "unsupported" }          // 브라우저·폰 — 업데이터가 없다
    | { status: "error" };

let activeCheck: Promise<UpdateCheckResult> | undefined;
let manualRequested = false;

export async function checkForUpdate({ manual = false } = {}): Promise<UpdateCheckResult> {
    if (!isDesktopShell()) return { status: "unsupported" };
    // 자동 확인 중 직접 확인을 눌러도 같은 네이티브 리소스는 한 번만 전달한다.
    manualRequested ||= manual;
    activeCheck ??= checkInstalledVersion().then((result) => {
        if (result.status === "available") {
            window.dispatchEvent(new CustomEvent<UpdateFound>(UPDATE_FOUND_EVENT, {
                detail: { update: result.update, manual: manualRequested },
            }));
        }
        return result;
    }).finally(() => {
        activeCheck = undefined;
        manualRequested = false;
    });
    return activeCheck;
}

async function checkInstalledVersion(): Promise<UpdateCheckResult> {
    try {
        const { check } = await import("@tauri-apps/plugin-updater");
        const update = await check();
        if (!update) return { status: "latest" };
        return { status: "available", update };
    } catch (err) {
        console.warn("[UPDATE_CHECK_FAILED]", err);
        return { status: "error" };
    }
}
