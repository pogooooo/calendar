export const isGemTheme = (name: string): boolean => name === "gem" || name.startsWith("gem-");

export function availableThemeName(name: string): string {
    if (!isGemTheme(name)) return name;
    return name === "gem-dark" ? name : "gem";
}
