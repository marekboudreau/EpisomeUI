export function useTsvConverter(){
    const generateTSV = (data: any[]): string => {
        if (data.length === 0) return '';

        const columns = [
            { header: "NAME", key: "name" },
            { header: "LOCUS TAG", key: "locusTag" },
            { header: "TYPE", key: "type" },
            { header: "FIRST NUCLEOID", key: "firstNucleoid" },
            { header: "LAST NUCLEOID", key: "lastNucleoid" },
            { header: "ISCOMPLEMENT", key: "isComplement" },
            { header: "TRANSLATION", key: "translation" },
            { header: "PRODUCT", key: "product" },
            { header: "PROTEIN", key: "protein" },
            { header: "PERCENT OF PLASMIDIC VALUE", key: "plasmidicPercent" }
        ];

        const headers = columns.map(c => c.header).join('\t');
        const rows = data.map(item => 
            columns.map(c => {
                const val = item[c.key];
                return (val === null || val === undefined || val === '') ? '--------' : String(val);
            }).join('\t')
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