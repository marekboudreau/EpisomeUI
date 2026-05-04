import type { PlasmidData } from "@/types/geneType";
import { ref } from "vue";

const MAX_POINTS_ON_GRAPH = 400;
const COMMIT_THROTTLE_MS = 100;

export class plasmidReaderService {
    public data = ref<PlasmidData[]>([])
    private filePath: string;
    private currentRequestId: number = 0;
    private lastProcessedId: number = -1;
    private framePending = false;
    private latestRange: { min: number, max: number, maxPoints: number } | null = null;

    private lastMin: number = 0;
    private lastMax: number = 0;

    // Staging area — plain array, NOT reactive. Flushed every ~100ms then cleared.
    private pendingItems: PlasmidData[] = [];
    private commitTimer: ReturnType<typeof setTimeout> | null = null;

    constructor(filePath: string) {
        this.filePath = filePath
        this.setupListeners();
    }

    public getFilePath(): string {
        return this.filePath;
    }

    private setupListeners() {
        window.electronAPI.onNewPlasmidBatch((response) => {
            if (response.requestId !== this.currentRequestId) {
                return;
            }

            // Accumulate in non-reactive staging — no Vue cascade triggered here
            this.pendingItems.push(...response.items);
            this.lastProcessedId = response.requestId;

            // Throttled commit: at most once per COMMIT_THROTTLE_MS
            if (!this.commitTimer) {
                this.commitTimer = setTimeout(() => {
                    this.commitPending();
                    this.commitTimer = null;
                }, COMMIT_THROTTLE_MS);
            }
        });
    }

    // Merge staged items into reactive data, applying the windowed buffer cleanup
    private commitPending() {
        if (this.pendingItems.length === 0) return;

        const map = new Map<number, PlasmidData>();
        const buffer = 100000;

        // Keep only existing items within the visible window + buffer
        for (const item of this.data.value) {
            if (item.nucleoid >= this.lastMin - buffer && item.nucleoid <= this.lastMax + buffer) {
                map.set(item.nucleoid, item);
            }
        }

        for (const item of this.pendingItems) {
            map.set(item.nucleoid, item);
        }

        // Clear the staging area — nothing accumulates
        this.pendingItems = [];

        // Single reactive assignment instead of one per batch
        this.data.value = Array.from(map.values()).sort((a, b) => a.nucleoid - b.nucleoid);
    }

    public updateData(min: number, max: number, maxPoints = MAX_POINTS_ON_GRAPH) {
        if (!this.filePath) return;
        
        this.lastMin = min;
        this.lastMax = max;
        this.latestRange = { min, max, maxPoints };

        if (this.framePending) return;

        this.framePending = true;
        requestAnimationFrame(() => {
            if (this.latestRange) {
                this.performUpdate(this.latestRange.min, this.latestRange.max, this.latestRange.maxPoints);
                this.latestRange = null;
            }
            this.framePending = false;
        });
    }

    private performUpdate(min: number, max: number, maxPoints: number) {
        this.currentRequestId = Date.now();

        window.electronAPI.sendStartPlasmidParsing(this.filePath, {
            min,
            max,
            requestId: this.currentRequestId,
            step: Math.max(1, Math.round((max - min) / maxPoints))
        });
    }
}