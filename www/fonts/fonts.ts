export const FONTES = [
    {
        texto: "Arial",
        valor: "arial",
    },
    {
        texto: "BPmono-Bold",
        valor: "bpmono-bold",
    },
    {
        texto: "CodeNewRoman-Bold",
        valor: "codenewroman-bold",
    },
    {
        texto: "Consolas",
        valor: "consolas",
    },
    {
        texto: "DejaVuSansMono",
        valor: "dejavusansmono",
    },
    {
        texto: "DejaVuSansMono-Bold",
        valor: "dejavusansmono-bold",
    },
    {
        texto: "Telegrama",
        valor: "telegrama",
    },
    {
        texto: "FromWhereYouAre",
        valor: "fromwhereyouare",
    },
    {
        texto: "Unispace-Bold",
        valor: "unispace-bold",
    },
];

export const FONTES_CODIGO_BARRAS = [
    ...FONTES,
    {
        texto: "OCR-B",
        valor: "ocr-b",
    },
];

export const FONTES_NUTRICIONAL_VERTICAL = [
    {
        texto: "Arial",
        valor: "arial",
    },
    {
        texto: "Helvetica",
        valor: "helvetica",
    },
];

const FONTES_NUTRICIONAL_CONDENSADAS = [
    {
        texto: "Arial Narrow",
        valor: "arial-narrow",
    },
    {
        texto: "Helvetica Condensed",
        valor: "helvetica-condensed",
    },
];

export const FONTES_NUTRICIONAL_VERTICAL_REDUZIDA = [
    ...FONTES_NUTRICIONAL_VERTICAL,
    ...FONTES_NUTRICIONAL_CONDENSADAS,
];

export const FONTES_NUTRICIONAL_LINEAR = [
    ...FONTES,
    FONTES_NUTRICIONAL_VERTICAL[1],
    ...FONTES_NUTRICIONAL_CONDENSADAS,
];
