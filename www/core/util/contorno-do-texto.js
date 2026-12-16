"use strict";
exports.__esModule = true;
var contornoActiveByContext = new WeakMap();
var applyForcaContorno = function (ctx, forcaContorno) {
    var active = typeof forcaContorno === "number" && forcaContorno > 0;
    contornoActiveByContext.set(ctx, active);
    if (active) {
        ctx.lineWidth = forcaContorno;
    }
};
exports.applyForcaContorno = applyForcaContorno;
var isContornoActive = function (ctx) { return contornoActiveByContext.get(ctx) === true; };
exports.isContornoActive = isContornoActive;
var strokeTextIfContorno = function (ctx, text, x, y, maxWidth) {
    if (!isContornoActive(ctx)) {
        return;
    }
    if (maxWidth === undefined) {
        ctx.strokeText(text, x, y);
    }
    else {
        ctx.strokeText(text, x, y, maxWidth);
    }
};
exports.strokeTextIfContorno = strokeTextIfContorno;
var readStrokeWidthOfContorno = function (ctx) { return isContornoActive(ctx) ? ctx.lineWidth : 0; };
exports.readStrokeWidthOfContorno = readStrokeWidthOfContorno;
//# sourceMappingURL=contorno-do-texto.js.map