"use strict";
exports.__esModule = true;
var DEFAULT_FORCA_CONTORNO_PX = 0.6;
exports.DEFAULT_FORCA_CONTORNO_PX = DEFAULT_FORCA_CONTORNO_PX;
var resolveForcaContorno = function (forcaContorno) {
    return typeof forcaContorno === "number" && forcaContorno > 0 ? forcaContorno : DEFAULT_FORCA_CONTORNO_PX;
};
exports.resolveForcaContorno = resolveForcaContorno;
var applyForcaContorno = function (ctx, forcaContorno) {
    ctx.lineWidth = resolveForcaContorno(forcaContorno);
};
exports.applyForcaContorno = applyForcaContorno;
var strokeTextWithContorno = function (ctx, text, x, y, maxWidth) {
    if (maxWidth === undefined) {
        ctx.strokeText(text, x, y);
    }
    else {
        ctx.strokeText(text, x, y, maxWidth);
    }
};
exports.strokeTextWithContorno = strokeTextWithContorno;
var readStrokeWidthOfContorno = function (ctx) { return ctx.lineWidth; };
exports.readStrokeWidthOfContorno = readStrokeWidthOfContorno;
//# sourceMappingURL=contorno-do-texto.js.map