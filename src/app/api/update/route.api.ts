import { NextRequest, NextResponse } from "next/server";

import { fetchUpdaterManifest } from "@/lib/githubRelease";

// 204는 업데이터가 즉시 '최신 버전'으로 간주한다. 조회 실패 시 다음 주소로 넘어가게 한다.
function feedUnavailable() {
    return new NextResponse(null, {
        status: 503,
        headers: { "Cache-Control": "no-store", "Retry-After": "60" },
    });
}

/**
 * 자동 업데이트가 읽는 자리 (`tauri.conf.json` 의 updater.endpoints).
 *
 * 릴리스의 latest.json 을 서버가 토큰으로 읽어, 파일 주소만 우리 쪽(`/api/download/<파일>`)으로
 * 바꿔 돌려준다. 앱은 GitHub 를 직접 부르지 않으므로 계정이 플래그돼 있어도 업데이트가 된다.
 * 서명은 그대로 넘긴다 — 검증은 앱이 제 공개키로 한다.
 *
 * 최신 여부는 앱이 실제로 받은 버전과 현재 버전을 비교해서 판정한다.
 */
export async function GET(req: NextRequest) {
    try {
        const manifest = await fetchUpdaterManifest();
        // build-updater-json.mjs가 필수로 지정한 Windows 설치 파일도 확인한다.
        if (!manifest?.version?.trim() || !manifest.platforms?.["windows-x86_64"]) return feedUnavailable();

        const origin = req.nextUrl.origin;
        const platforms: Record<string, { signature: string; url: string }> = {};

        for (const [key, value] of Object.entries(manifest.platforms)) {
            const name = value.url.split("/").pop();
            if (!name || !value.signature?.trim()) return feedUnavailable();
            platforms[key] = { signature: value.signature, url: `${origin}/api/download/${encodeURIComponent(name)}` };
        }

        return NextResponse.json({ ...manifest, platforms }, {
            headers: { "Cache-Control": "no-store" },
        });
    } catch (error) {
        console.error("[UPDATE_FEED_ERROR]", error);
        return feedUnavailable();
    }
}
