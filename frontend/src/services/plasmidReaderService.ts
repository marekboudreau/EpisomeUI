import type { PlasmidData } from "@/types/geneType";
import { ref } from "vue";

const MAX_POINTS_ON_GRAPH = 400;
export class plasmidReaderService {
    public data = ref<PlasmidData[]>([])
    private filePath: string;
    private currentRequestId: number = 0;
    private lastProcessedId: number = -1;
    private framePending = false;
    private latestRange: { min: number, max: number } | null = null;

    private lastMin: number = 0;
    private lastMax: number = 0;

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

            // Utilise une Map pour fusionner et filtre pour ne garder que la zone visible (+ buffer)
            const map = new Map<number, PlasmidData>();
            const buffer = 100000;

            for (const item of this.data.value) {
                if (item.nucleoid >= this.lastMin - buffer && item.nucleoid <= this.lastMax + buffer) {
                    map.set(item.nucleoid, item);
                }
            }

            for (const item of response.items) {
                map.set(item.nucleoid, item);
            }

            this.data.value = Array.from(map.values()).sort((a, b) => a.nucleoid - b.nucleoid);
            this.lastProcessedId = response.requestId;
        });
    }

    public updateData(min: number, max: number) {
        if (!this.filePath) return;
        
        this.lastMin = min;
        this.lastMax = max;
        this.latestRange = { min, max };

        if (this.framePending) return;

        this.framePending = true;
        requestAnimationFrame(() => {
            if (this.latestRange) {
                this.performUpdate(this.latestRange.min, this.latestRange.max);
                this.latestRange = null;
            }
            this.framePending = false;
        });
    }

    private performUpdate(min: number, max: number) {
        this.currentRequestId = Date.now();

        window.electronAPI.sendStartPlasmidParsing(this.filePath, {
            min,
            max,
            requestId: this.currentRequestId,
            step: Math.max(1, Math.round((max - min) / MAX_POINTS_ON_GRAPH))
        });
    }
}