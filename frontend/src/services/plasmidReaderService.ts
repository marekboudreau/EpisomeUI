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

    private lastBatchIndex = 0;//debug
    private setupListeners() {
        window.electronAPI.onNewPlasmidBatch((response) => {
            // Condition de survie : le batch DOIT correspondre à la requête active
            if (response.requestId !== this.currentRequestId) {
                console.warn(`[RENDER] ⚠️ BATCH REJETÉ : Arrivé pour ${response.requestId} mais le service attend déjà ${this.currentRequestId}`);
                return; 
            }
            // Si c'est le premier batch de CETTE requête, on remplace tout.
            // Sinon, on ajoute à la suite.
            if (this.lastProcessedId !== response.requestId) {
                console.log(`[3. RENDER RECEIVE] 📥 Premier batch pour: ${response.requestId}`);
                this.data.value = [...response.items];
                this.lastProcessedId = response.requestId;
            } else {
                // On vérifie qu'on n'ajoute pas des doublons si le Main renvoie le même batch
                this.data.value.push(...response.items);
            }
        });
    }

    public updateData(min: number, max: number) {
        if (!this.filePath) return; // On ignore si une requête est déjà en cours

        this.currentRequestId = Date.now();
        console.log(`[1. RENDER -> MAIN] 📤 Envoi requête: ${this.currentRequestId} | Range: [${min} - ${max}]`);

        window.electronAPI.sendStartPlasmidParsing(this.filePath, {
            min, 
            max, 
            requestId: this.currentRequestId, 
            step: Math.max(1, Math.round((max - min) / MAX_POINTS_ON_GRAPH))
        });
    }
}