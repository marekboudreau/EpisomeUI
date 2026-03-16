import * as fs from 'fs';
import type {Gene} from '../types/geneType'
import { ref } from 'vue';

export class geneReaderService{
    public static genes = ref<Gene[]>([]);
    
    public static init(){
        window.electronAPI.onNewBatch((batch: Gene[]) => {
            this.genes.value.push(...batch);
        })
    }

    public static start(filePath: string){
        this.genes.value = [];
        window.electronAPI.sendStartParsing(filePath)
    }

    public static parseLine(line: string): Gene | null {
        const RANGE_REGEX = /(\d+)\.\.(\d+)/;
        if(line.includes('gene')){
            const geneCoordinates = line.match(RANGE_REGEX)
            if(geneCoordinates && geneCoordinates[1] && geneCoordinates[2]){
                const isComplement = line.includes("complement")

                console.log("first: " + geneCoordinates[1] + " last: " + geneCoordinates[2]);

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