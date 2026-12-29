/**
 * Splits an array into chunks of specified size
 */
export function chunk<T>(arr: T[], size: number): T[][] {
    const res = [];
    for (let i = 0; i < arr.length; i += size) {
        res.push(arr.slice(i, i + size));
    }
    return res;
}

/**
 * Calculates cubic ease-in-out progress
 */
export function cubicEaseInOut(progress: number): number {
    return progress < 0.5
        ? 4 * progress * progress * progress  // Cubic ease-in
        : 1 - Math.pow(-2 * progress + 2, 3) / 2; // Cubic ease-out
}

/**
 * Maps scroll progress to width value
 */
export function mapProgressToWidth(
    progress: number,
    minWidth: number = 25,
    maxWidth: number = 100
): number {
    const easedProgress = cubicEaseInOut(progress);
    return maxWidth - (easedProgress * (maxWidth - minWidth));
}

