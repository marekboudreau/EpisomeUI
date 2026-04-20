import type { PlasmidData } from "@/types/geneType";
import { ref } from "vue";

export class plasmidReaderService{
    public data = ref<PlasmidData[]>([])
    private filePath: string;
    private currentRequestId: number = 0;

    constructor(filePath: string){
        this.filePath = filePath
    }

    public updateData(min: number, max: number){
        if(this.filePath) return;

        this.currentRequestId = Date.now();

        window.electronAPI.sendStartPlasmidParsing(this.filePath, {
            min,
            max,
            requestId: this.currentRequestId
        });
    }
}