import * as fs from 'fs';
import type {Gene} from '../types/geneType'
import { ref } from 'vue';

const timeLimitBeforeGeneUpdate = 200

export class geneReaderService{
    public static genes = ref<Gene[]>([]);
    private static nextGeneBatch: Gene[] = [];

    private static currentRequestId = 0;
    private static currentPath = "";
    private static debounceTimer: ReturnType<typeof setTimeout> | null = null;
    private static lastGeneUpdateRequest = 0;

    public static init(){
        window.electronAPI.onNewBatch((data: { genes: Gene[], requestId: number }) => {
            if (data.requestId === this.currentRequestId) {
                this.nextGeneBatch.push(...data.genes);
            }
        })

        window.electronAPI.onParsingState((data: { state: string, requestId: number }) => {
            if (data.state === 'finished' && data.requestId === this.currentRequestId) {
                this.genes.value = [...this.nextGeneBatch];
            }
        });
    }

    public static start(filePath: string, min: number, max: number){
        this.currentRequestId++;
        this.genes.value = [];
        this.currentPath = filePath;
        window.electronAPI.sendStartParsing(filePath, {min, max, requestId: this.currentRequestId})
    }

    public static updateGenes(min: number, max: number){
        if (!this.currentPath) return;
        if (this.debounceTimer) clearTimeout(this.debounceTimer);

        if(Date.now() - this.lastGeneUpdateRequest > timeLimitBeforeGeneUpdate){
            this.executeLoad(min, max)
        }else{
            this.debounceTimer = setTimeout(() => {
                this.executeLoad(min, max)
            }, 50);
        }
    }

    private static executeLoad(min: number, max: number) {
        this.currentRequestId++;
        const requestId = this.currentRequestId;

        this.lastGeneUpdateRequest = Date.now();
        this.nextGeneBatch = [];
        window.electronAPI.sendStartParsing(this.currentPath, { min, max, requestId});
    }

    public static parseLine(line: string): Gene | null {
        const RANGE_REGEX = /(\d+)\.\.(\d+)/;
        if(line.includes('gene')){
            const geneCoordinates = line.match(RANGE_REGEX)
            if(geneCoordinates && geneCoordinates[1] && geneCoordinates[2]){
                const isComplement = line.includes("complement")

                return {
                    isComplement: isComplement,
                    firstNucleoid: Number(geneCoordinates[1]), 
                    lastNucleoid: Number(geneCoordinates[2])
                }
            }
        }
        return null
    }
}