import type { PlasmidData } from "@/types/geneType";
import { ref } from "vue";

const MAX_POINTS_ON_GRAPH = 400;

export class plasmidReaderService{
    public data = ref<PlasmidData[]>([])
    private filePath: string;
    private currentRequestId: number = 0;
    private lastProcessedId: number = -1;

    constructor(filePath: string){
        this.filePath = filePath
        this.setupListeners();
    }

    public getFilePath(): string {
        return this.filePath;
    }

    private setupListeners() {
        window.electronAPI.onNewPlasmidBatch((response) => {
            if (response.requestId === this.currentRequestId) {
                if (this.lastProcessedId !== this.currentRequestId) {
                    this.data.value = [...response.items];
                    this.lastProcessedId = this.currentRequestId;
                } else {
                    this.data.value.push(...response.items);
                }
            }
        });
    }

    public updateData(min: number, max: number){
        if(!this.filePath) return;

        const step = Math.max(1, Math.round((max - min) / MAX_POINTS_ON_GRAPH));

        this.currentRequestId = Date.now();

        window.electronAPI.sendStartPlasmidParsing(this.filePath, {
            min,
            max,
            requestId: this.currentRequestId,
            step
        });
    }
}