import * as fs from 'fs';
import type {Gene} from '../types/geneType'

class geneReaderService{
    public static genes: Gene[];

    getGenesFromFile = (filePath: string) => {
        const content =  fs.readFileSync(filePath, 'utf-8')
        const lines: string[] = content.split(/\r?\n/);
        const RANGE_REGEX = /(\d+)\.\.(\d+)/;

        for (const line of lines) {
            if(line.includes("gene")){
                const geneCoordinates = line.match(RANGE_REGEX)
                if(geneCoordinates && geneCoordinates[1] && geneCoordinates[2]){
                    const isComplement = line.includes("complement")
                    geneReaderService.genes.push({isComplement: isComplement, firstNucleoid: Number(geneCoordinates[1]), lastNucleoid: Number(geneCoordinates[2])})
                }
            }   
        }
    }
}

export default new geneReaderService()