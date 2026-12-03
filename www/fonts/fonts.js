"use strict";
exports.__esModule = true;
exports.FONTES = [
    {
        texto: "Arial",
        valor: "arial"
    },
    {
        texto: "BPmono-Bold",
        valor: "bpmono-bold"
    },
    {
        texto: "CodeNewRoman-Bold",
        valor: "codenewroman-bold"
    },
    {
        texto: "Consolas",
        valor: "consolas"
    },
    {
        texto: "DejaVuSansMono",
        valor: "dejavusansmono"
    },
    {
        texto: "DejaVuSansMono-Bold",
        valor: "dejavusansmono-bold"
    },
    {
        texto: "Telegrama",
        valor: "telegrama"
    },
    {
        texto: "FromWhereYouAre",
        valor: "fromwhereyouare"
    },
    {
        texto: "Unispace-Bold",
        valor: "unispace-bold"
    },
];
exports.FONTES_CODIGO_BARRAS = exports.FONTES.concat([
    {
        texto: "OCR-B",
        valor: "ocr-b"
    },
]);
exports.FONTES_NUTRICIONAL_VERTICAL = [
    {
        texto: "Arial",
        valor: "arial"
    },
    {
        texto: "Helvetica",
        valor: "helvetica"
    },
];
var FONTES_NUTRICIONAL_CONDENSADAS = [
    {
        texto: "Arial Narrow",
        valor: "arial-narrow"
    },
    {
        texto: "Helvetica Condensed",
        valor: "helvetica-condensed"
    },
];
exports.FONTES_NUTRICIONAL_VERTICAL_REDUZIDA = exports.FONTES_NUTRICIONAL_VERTICAL.concat(FONTES_NUTRICIONAL_CONDENSADAS);
exports.FONTES_NUTRICIONAL_LINEAR = exports.FONTES.concat([
    exports.FONTES_NUTRICIONAL_VERTICAL[1]
], FONTES_NUTRICIONAL_CONDENSADAS);
//# sourceMappingURL=fonts.js.map