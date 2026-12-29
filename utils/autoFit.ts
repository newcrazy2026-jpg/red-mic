export function computeAutoFitFontSize(
    containerWidth: number,
    contentWidth: number,
    maxFontSize: number,
    minFontSize: number
): number {
    if (
        !Number.isFinite(containerWidth) ||
        !Number.isFinite(contentWidth) ||
        !Number.isFinite(maxFontSize) ||
        !Number.isFinite(minFontSize) ||
        containerWidth <= 0 ||
        contentWidth <= 0 ||
        maxFontSize <= 0
    ) {
        return Math.max(1, maxFontSize || 14);
    }

    const safeMin = Math.max(8, Math.min(minFontSize, maxFontSize));
    if (contentWidth <= containerWidth) {
        return maxFontSize;
    }

    const scaled = (containerWidth / contentWidth) * maxFontSize;
    return Math.max(safeMin, Math.min(maxFontSize, Math.floor(scaled * 10) / 10));
}
