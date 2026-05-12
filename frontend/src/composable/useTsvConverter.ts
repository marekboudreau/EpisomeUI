export function useTsvConverter(){
    const CHUNK_SIZE = 1500;

    const generateTSV = async (data: any[], onProgress: (p: number) => void): Promise<string> => {
        if (data.length === 0) return '';

        const columns = [
            { header: "𝗡𝗔𝗠𝗘", key: "name" },
            { header: "𝗟𝗢𝗖𝗨𝗦 𝗧𝗔𝗚", key: "locusTag" },
            { header: "𝗧𝗬𝗣𝗘", key: "type" },
            { header: "𝗙𝗜𝗥𝗦𝗧 𝗡𝗨𝗖𝗟𝗘𝗢𝗜𝗗", key: "firstNucleoid" },
            { header: "𝗟𝗔𝗦𝗧 𝗡𝗨𝗖𝗟𝗘𝗢𝗜𝗗", key: "lastNucleoid" },
            { header: "𝗜𝗦𝗖𝗢𝗠𝗣𝗟𝗘𝗠𝗘𝗡𝗧", key: "isComplement" },
            { header: "𝗧𝗥𝗔𝗡𝗦𝗟𝗔𝗧𝗜𝗢𝗡", key: "translation" },
            { header: "𝗣𝗥𝗢𝗗𝗨𝗖𝗧", key: "product" },
            { header: "𝗣𝗥𝗢𝗧𝗘𝗜𝗡", key: "protein" },
            { header: "𝗣𝗟𝗔𝗦𝗠𝗜𝗗𝗜𝗖 %", key: "plasmidicPercent" }
        ];

        const headerRow = columns.map(c => c.header).join('\t');
        let rows: string[] = [];

        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            const chunkRows = chunk.map(item =>
                columns.map(c => {
                    const val = item[c.key];
                    return (val === null || val === undefined || val === '') ? '--------' : String(val);
                }).join('\t')
            );
            rows.push(...chunkRows);

            const progress = Math.round((i / data.length) * 100);
            onProgress(90 + (progress * 0.1));
            await new Promise(resolve => setTimeout(resolve, 0));
        }

        return [headerRow, ...rows].join('\n');
    };

    /**
     * Builds the TSV string then asks the main process to show a native save dialog
     * and write the file directly. Returns true if the user saved, false if cancelled.
     *
     * Going through IPC (instead of Blob + <a download>) avoids:
     *  - the GC stall the renderer suffers when Electron tears down a cancelled
     *    download that still references a multi-MB blob,
     *  - the URL.revokeObjectURL race that can write empty files on success.
     */
    const downloadTSV = async (
        data: any[],
        filename = 'export.tsv',
        onProgress: (p: number) => void
    ): Promise<boolean> => {
        const content = await generateTSV(data, onProgress);
        const result = await window.electronAPI.saveTsvFile(content, filename);
        onProgress(100);
        return result.saved;
    };

    return { downloadTSV }
}
