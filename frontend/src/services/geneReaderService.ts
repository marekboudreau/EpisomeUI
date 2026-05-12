import type { Gene } from '../types/geneType'
import type { PlasmidRegion } from '../types/geneType'
import { ref } from 'vue';

const timeLimitBeforeGeneUpdate = 200

export class geneReaderService {
    public genes = ref<Gene[]>([]);
    private nextGeneBatch: Gene[] = [];
    private static lastGene: Gene | null = null;
    /** GBFF /translation can span lines; mirrors main-process streaming parser behaviour. */
    private static gbffReadingTranslation = false;

    /**
     * When streaming parse merges a duplicate-range gene+CDS into one object, parseLine still
     * creates a new CDS object internally — point lastGene back at the merged feature so qualifiers
     * (including /translation) attach to what the UI receives.
     */
    public static setLastGeneForStreamingParse(gene: Gene | null) {
        this.lastGene = gene;
    }

    private currentRequestId = 0;
    private currentPath = "";
    private debounceTimer: ReturnType<typeof setTimeout> | null = null;
    private lastGeneUpdateRequest = 0;
    private tabIndex: number;
    private filterRegions: readonly PlasmidRegion[] | null = null;
    private lengthFilter: number | null = null;
    private maxLengthFilter: number | null = null;

    private static geneIdCounter = 0;

    constructor(tabIndex: number) {
        this.tabIndex = tabIndex
        window.electronAPI.onNewBatch((data: { genes: Gene[], requestId: number }) => {
            if (data.requestId === this.currentRequestId) {
                this.nextGeneBatch.push(...data.genes);
            }
        });

        window.electronAPI.onParsingState((data: { state: string, requestId: number }) => {
            if (data.state === 'finished' && data.requestId === this.currentRequestId) {
                this.genes.value = [...this.nextGeneBatch];
                this.nextGeneBatch = [];
            }
        });
    }

    public async getGenesInRegions(filePath: string, regions: readonly PlasmidRegion[], plasmidFilePath?: string): Promise<Gene[]> {
        return await window.electronAPI.getGenesInRegions(filePath, JSON.parse(JSON.stringify(regions)), plasmidFilePath);
    }

    public static initGlobal(activeTab: { value: number }, setTotalGenomeLength: (len: number) => void) {
        window.electronAPI.onGenomeLength((data: { length: number, requestId: number, activeTab: number }) => {
            if (data.activeTab === activeTab.value) {
                setTotalGenomeLength(data.length);
            }
        });
    }

    public setFilterRegions(regions: readonly PlasmidRegion[] | null) {
        this.filterRegions = regions;
    }

    public setLengthFilter(length: number | null) {
        this.lengthFilter = length;
    }

    public setMaxLengthFilter(length: number | null) {
        this.maxLengthFilter = length;
    }

    public start(filePath: string, min: number, max: number) {
        this.currentRequestId = Date.now() + Math.floor(Math.random() * 1000);

        this.genes.value = [];
        this.nextGeneBatch = [];
        this.currentPath = filePath;

        const params: any = { min, max, requestId: this.currentRequestId, tabIndex: this.tabIndex };
        if (this.filterRegions !== null) {
            params.filterRegions = JSON.parse(JSON.stringify(this.filterRegions));
        }
        if (this.lengthFilter !== null) {
            params.lengthFilter = this.lengthFilter;
        }
        if (this.maxLengthFilter !== null) {
            params.maxLengthFilter = this.maxLengthFilter;
        }
        window.electronAPI.sendStartParsing(filePath, params)
    }

    public updateGenes(min: number, max: number) {
        if (!this.currentPath) return;
        if (this.nextGeneBatch.length > 0) return;
        if (this.debounceTimer) clearTimeout(this.debounceTimer);

        if (Date.now() - this.lastGeneUpdateRequest > timeLimitBeforeGeneUpdate) {
            this.executeLoad(min, max)
        } else {
            this.debounceTimer = setTimeout(() => {
                this.executeLoad(min, max)
            }, 50);
        }
    }

    public updateTabIndex(newTabIndex: number) {
        this.tabIndex = newTabIndex
    }

    public clear() {
        this.currentPath = "";
        this.genes.value = [];
        this.nextGeneBatch = [];
        this.currentRequestId = 0;
        this.filterRegions = null;
        this.lengthFilter = null;
        this.maxLengthFilter = null;
        if (this.debounceTimer) clearTimeout(this.debounceTimer);
    }

    public clearGenes() {
        this.genes.value = [];
        this.nextGeneBatch = [];
    }

    private executeLoad(min: number, max: number) {
        this.currentRequestId = Date.now() + Math.floor(Math.random() * 1000);
        const requestId = this.currentRequestId;

        this.lastGeneUpdateRequest = Date.now();
        this.nextGeneBatch = [];
        const params: any = { min, max, requestId, tabIndex: this.tabIndex };
        if (this.filterRegions !== null) {
            params.filterRegions = JSON.parse(JSON.stringify(this.filterRegions));
        }
        if (this.lengthFilter !== null) {
            params.lengthFilter = this.lengthFilter;
        }
        if (this.maxLengthFilter !== null) {
            params.maxLengthFilter = this.maxLengthFilter;
        }
        window.electronAPI.sendStartParsing(this.currentPath, params);
    }

    public static getTotalLength(line: string): number | null {
        // GFF3
        if (line.startsWith('##sequence-region')) {
            const parts = line.split(/\s+/);
            if (parts.length >= 4) return Number(parts[3]);
        }
        // GFF3 2
        if (line.includes('\tregion\t')) {
            const cols = line.split('\t');
            if (cols[4]) return Number(cols[4]);
        }
        // GBFF
        if (line.trim().startsWith('source')) {
            const match = line.match(/(\d+)\.\.(\d+)/);
            if (match) return Number(match[2]);
        }
        //GBK
        if (line.startsWith('LOCUS')) {
            const match = line.match(/(\d+)\s+bp/);
            if (match) return Number(match[1]);
        }
        return null;
    }

    public static parseLine(line: string): Gene | null {
        if (line.startsWith('#')) return null

        //gff3
        const GFF_REGEX = /^[^\t ]+[\t ]+[^\t ]+[\t ]+(gene|CDS)[\t ]+(\d+)[\t ]+(\d+)[\t ]+[^\t ]+[\t ]+([+\-])/i;
        const gffMatch = line.match(GFF_REGEX);

        if (gffMatch) {
            const columns = line.split('\t');
            const attributes = columns[8] || "";

            const nameMatch = attributes.match(/Name=([^;]+)/i);
            const idMatch = attributes.match(/ID=([^;]+)/i);
            const productMatch = attributes.match(/product=([^;]+)/i);
            const locusMatch = attributes.match(/locus_tag=([^;]+)/i);
            const translationMatch = attributes.match(/translation=([^; \t\n\r]+)/i);
            const proteinMatch = attributes.match(/protein_id=([^;]+)/i);

            return {
                type: (gffMatch?.[1] ?? "gene").toLowerCase(),
                isComplement: gffMatch[4] === '-',
                firstNucleoid: Number(gffMatch[2]),
                lastNucleoid: Number(gffMatch[3]),
                name: (nameMatch?.[1] ?? idMatch?.[1] ?? ""),
                locusTag: (locusMatch?.[1] ?? idMatch?.[1] ?? ""),
                product: decodeURIComponent(productMatch?.[1] ?? ""),
                protein: proteinMatch?.[1] ?? "",
                translation: translationMatch?.[1] ? decodeURIComponent(translationMatch[1]) : "",
                id: ++geneReaderService.geneIdCounter
            };
        }

        //GBK/GBFF
        const trimmed = line.trim();

        // 1. Détection des coordonnées : on crée et on retourne DIRECTEMENT l'objet
        if (line.includes('  gene  ') || line.includes('  CDS  ')) {
            const gbMatch = line.match(/(\d+)\.\.(\d+)/);
            if (gbMatch) {
                geneReaderService.gbffReadingTranslation = false;
                this.lastGene = {
                    type: line.includes('CDS') ? 'cds' : 'gene',
                    isComplement: line.includes("complement"),
                    firstNucleoid: Number(gbMatch[1]),
                    lastNucleoid: Number(gbMatch[2]),
                    name: "", locusTag: "", product: "", protein: "", translation: "",
                    id: ++geneReaderService.geneIdCounter
                };
                return this.lastGene; // On le donne tout de suite à l'UI
            }
        }

        // 2. Remplissage par référence : l'objet est déjà dans la liste 'genes', on le complète
        if (this.lastGene) {
            if (trimmed.startsWith('/translation=')) {
                // GenBank often splits /translation across lines with no closing " on the first line;
                // a single-line regex misses the first segment after the opening ".
                const afterKey = trimmed.slice('/translation='.length).trimStart();
                const openQuote = afterKey.indexOf('"');
                const base = this.lastGene.translation ?? '';
                if (openQuote >= 0) {
                    const afterOpen = afterKey.slice(openQuote + 1);
                    const closeIdx = afterOpen.indexOf('"');
                    if (closeIdx >= 0) {
                        this.lastGene.translation = base + afterOpen.slice(0, closeIdx).replace(/\s/g, '');
                        geneReaderService.gbffReadingTranslation = false;
                    } else {
                        this.lastGene.translation = base + afterOpen.replace(/[\s"]/g, '');
                        geneReaderService.gbffReadingTranslation = true;
                    }
                } else {
                    this.lastGene.translation = base;
                    geneReaderService.gbffReadingTranslation = true;
                }
            } else if (geneReaderService.gbffReadingTranslation && !trimmed.startsWith('/')) {
                this.lastGene.translation += trimmed.replace(/[\s"]/g, '');
            } else if (trimmed.startsWith('/')) {
                geneReaderService.gbffReadingTranslation = false;
            }

            if (trimmed.startsWith('/gene=')) this.lastGene.name = trimmed.match(/"([^"]+)"/)?.[1] ?? "";
            if (trimmed.startsWith('/locus_tag=')) this.lastGene.locusTag = trimmed.match(/"([^"]+)"/)?.[1] ?? "";
            if (trimmed.startsWith('/product=')) this.lastGene.product = trimmed.match(/"([^"]+)"/)?.[1] ?? "";
            if (trimmed.startsWith('/protein_id=')) this.lastGene.protein = trimmed.match(/"([^"]+)"/)?.[1] ?? "";
        }

        return null;
    }
}