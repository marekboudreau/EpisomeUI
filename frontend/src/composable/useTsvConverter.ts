export function useTsvConverter(){
    const generateTSV = (data: Record<string, any>[]): string => {
        if (data.length === 0) return '';

        const headers = Object.keys(data[0] || {});
        const rows = data.map(obj => 
            headers.map(header => String(obj[header] ?? '')).join('\t')
        );

        return [headers.join('\t'), ...rows].join('\n');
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