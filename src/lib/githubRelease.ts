/**
 * GitHub 릴리스 읽기 — 내려받기와 자동 업데이트가 함께 쓴다.
 *
 * 계정이 플래그되면 저장소·릴리스·자산이 **익명에게는 404** 다 (저장소 페이지까지).
 * 그래서 서버(Worker)가 토큰으로 읽어 사용자에게 흘려보낸다. 사용자는 GitHub 를 직접 부르지 않는다.
 * 토큰(`GITHUB_TOKEN`, Worker 시크릿)이 없으면 예전처럼 익명으로 시도한다 — 로컬 개발용.
 *
 * 또 하나: CI 가 죽어 운영체제마다 판이 어긋날 수 있다(윈도우만 새 판이 나오는 식).
 * 그래서 "가장 최신 릴리스" 하나만 보지 않고, **그 파일이 있는 가장 최신 릴리스**를 찾아 내려간다.
 */

export const REPO = process.env.GITHUB_REPO ?? "pogooooo/calendar";
const API = `https://api.github.com/repos/${REPO}`;
const UA = "cronos-download";
/** GitHub's maximum page size. Continue through older pages when needed. */
const TAG_PAGE_SIZE = 100;

export type Asset = { id: number; name: string; browser_download_url: string; size: number };
export type Release = { tag_name?: string; body?: string; draft?: boolean; prerelease?: boolean; assets?: Asset[] };

/** 업데이터가 읽는 파일의 모양 (tauri-plugin-updater 의 static JSON) */
export type UpdaterManifest = {
    version: string;
    notes?: string;
    pub_date?: string;
    platforms?: Record<string, { signature: string; url: string }>;
};

const token = () => process.env.GITHUB_TOKEN;

const ghHeaders = (accept: string): Record<string, string> => {
    const h: Record<string, string> = { Accept: accept, "User-Agent": UA };
    const t = token();
    if (t) h.Authorization = `Bearer ${t}`;
    return h;
};

const ghJson = async <T>(path: string): Promise<T | null> => {
    const res = await fetch(`${API}/${path}`, {
        headers: ghHeaders("application/vnd.github+json"),
        cf: { cacheTtl: 600, cacheEverything: true },
    } as RequestInit);
    if (!res.ok) return null;
    return await res.json() as T;
};

export const fetchLatestRelease = () => ghJson<Release>("releases/latest");

/**
 * 새것부터 차례로 훑는다.
 *
 * `/releases` 목록 API 는 플래그된 계정에서 **빈 배열**을 준다(토큰이 있어도). 반면
 * `/releases/latest`, `/releases/tags/{tag}`, `/tags` 는 멀쩡하다.
 * 태그를 최근 것부터 읽고 각 태그의 게시된 릴리스를 확인한다.
 * 태그만 있고 릴리스가 없는 것(v1.0.2 처럼)은 404 라 건너뛴다.
 */
async function* walkTaggedReleases(skipTag?: string): AsyncGenerator<Release> {
    for (let page = 1; ; page += 1) {
        const tags = await ghJson<{ name: string }[]>(`tags?per_page=${TAG_PAGE_SIZE}&page=${page}`);
        if (!tags?.length) return;

        for (const { name } of tags) {
            if (name === skipTag) continue;
            const rel = await ghJson<Release>(`releases/tags/${encodeURIComponent(name)}`);
            if (rel && !rel.draft && !rel.prerelease) yield rel;
        }
        if (tags.length < TAG_PAGE_SIZE) return;
    }
}

export const findAsset = (release: Release | null, name: string): Asset | null =>
    release?.assets?.find((a) => a.name === name) ?? null;

/** 조건에 맞는 자산이 있는 가장 최신 릴리스를 찾는다 */
export async function findInReleases(
    match: (a: Asset) => boolean,
    { preferTags = false }: { preferTags?: boolean } = {},
): Promise<{ release: Release; asset: Asset } | null> {
    const latest = await fetchLatestRelease();
    const latestAsset = latest?.assets?.find(match);
    const fallback = latest && latestAsset ? { release: latest, asset: latestAsset } : null;
    if (fallback && !preferTags) return fallback;

    for await (const release of walkTaggedReleases(preferTags ? undefined : latest?.tag_name)) {
        const asset = release.assets?.find(match);
        if (asset) return { release, asset };
    }
    return fallback;
}

/**
 * 자산 하나를 받아 온다.
 *
 * 토큰이 있으면 API 로 받는다 — 플래그된 저장소도 열린다. 이때 GitHub 는 서명된 S3 주소로 302 를 준다.
 * 그 주소에 Authorization 을 같이 보내면 거절당할 수 있으므로, 리디렉트를 손수 따라가며 토큰을 뗀다.
 */
export async function fetchAsset(asset: Asset): Promise<Response | null> {
    const t = token();
    if (!t) {
        const res = await fetch(asset.browser_download_url, { headers: { "User-Agent": UA }, redirect: "follow" });
        return res.ok && res.body ? res : null;
    }

    const first = await fetch(`${API}/releases/assets/${asset.id}`, {
        headers: ghHeaders("application/octet-stream"),
        redirect: "manual",
    });

    if (first.status >= 300 && first.status < 400) {
        const location = first.headers.get("location");
        if (!location) return null;
        const res = await fetch(location, { headers: { "User-Agent": UA }, redirect: "follow" });
        return res.ok && res.body ? res : null;
    }

    return first.ok && first.body ? first : null;
}

/** 같은 워커가 잠깐 들고 있는 latest.json — 앱마다 켤 때·6시간마다 묻는데 그때마다 GitHub 에 서너 번씩 다녀왔다 */
const MANIFEST_TTL_MS = 5 * 60 * 1000;
let manifestCache: { at: number; value: UpdaterManifest | null } | null = null;

/** 릴리스에 올라 있는 latest.json (업데이터가 읽는 파일) — 그게 있는 가장 최신 릴리스에서 */
export async function fetchUpdaterManifest(): Promise<UpdaterManifest | null> {
    if (manifestCache && Date.now() - manifestCache.at < MANIFEST_TTL_MS) return manifestCache.value;
    const value = await readUpdaterManifest();
    // 못 읽은 것(null)은 들고 있지 않는다 — 잠깐의 실패로 5분 동안 "새 판 없음" 이 되지 않게
    if (value) manifestCache = { at: Date.now(), value };
    return value;
}

async function readUpdaterManifest(): Promise<UpdaterManifest | null> {
    const hit = await findInReleases((a) => a.name === "latest.json");
    if (!hit) return null;
    const res = await fetchAsset(hit.asset);
    if (!res) return null;
    try {
        return await res.json() as UpdaterManifest;
    } catch {
        return null;
    }
}

/** 자산을 그대로 흘려보내는 응답 */
export function assetResponse(asset: Asset, upstream: Response): Response {
    const headers = new Headers({
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${asset.name}"`,
        "Cache-Control": "public, max-age=3600",
    });
    const length = upstream.headers.get("content-length");
    if (length) headers.set("Content-Length", length);
    return new Response(upstream.body, { headers });
}
