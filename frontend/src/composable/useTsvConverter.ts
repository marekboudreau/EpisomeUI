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

    const downloadTSV = async (data: any[], filename = 'export.tsv', onProgress: (p: number) => void) => {
        const content = await generateTSV(data, onProgress);
        const blob = new Blob([content], { type: 'text/tab-separated-values' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        onProgress(100);
    };

    return { downloadTSV }
}