export function useTsvConverter(){
    const generateTSV = (data: any[]): string => {
        if (data.length === 0) return '';

        const columns = [
            { header: "name", key: "name" },
            { header: "locus tag", key: "locusTag" },
            { header: "type", key: "type" },
            { header: "first nucleoid", key: "firstNucleoid" },
            { header: "last nucleoid", key: "lastNucleoid" },
            { header: "iscomplement", key: "isComplement" },
            { header: "translation", key: "translation" },
            { header: "product", key: "product" },
            { header: "protein", key: "protein" },
            { header: "percent of plasmidic value", key: "plasmidicPercent" }
        ];

        const headers = columns.map(c => c.header).join('\t');
        const rows = data.map(item => 
            columns.map(c => String(item[c.key] ?? '')).join('\t')
        );

        return [headers, ...rows].join('\n');
    };

    const downloadTSV = (data: any[], filename = 'export.tsv') => {
        const tsvContent = generateTSV(data);
        const blob = new Blob([tsvContent], { type: 'text/tab-separated-values' });

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        
        link.href = url;
        link.download = filename;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    };

    return {downloadTSV}
}