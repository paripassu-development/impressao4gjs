"use strict";
exports.__esModule = true;
var param_utils_1 = require("../core/util/param-utils");
var tabela_nutricional_utils_1 = require("../core/util/tabela-nutricional-utils");
var default_1 = require("../default");
var mm_1 = require("./mm");
var tabela_nutricional_layout_1 = require("./tabela-nutricional-layout");
var TABLE_FONT_HEIGHT_AT_SCALE_ONE_MM = 2.1;
var NORMA_TITLE = "Informação nutricional";
var DEFAULT_PER_100_TEXT = "100g";
var NORMA_VD_LABEL = "%VD*";
var NORMA_VD_NOTE = "*Percentual de valores diários fornecidos pela porção.";
var NORMA_READY_TO_EAT_NOTE = "**No alimento pronto para o consumo.";
var DEFAULT_FONT_NAME = "arial";
exports.DESENHO_DA_TABELA_DO_EDITOR = "editor";
function usesTabelaDoEditor(model) {
    return !!model && !!model.etiqueta && model.etiqueta.desenhoDaTabelaNutricional === exports.DESENHO_DA_TABELA_DO_EDITOR;
}
exports.usesTabelaDoEditor = usesTabelaDoEditor;
function readFontScale(alturaMm) {
    return alturaMm > 0 ? alturaMm / TABLE_FONT_HEIGHT_AT_SCALE_ONE_MM : 1;
}
function buildCanvasFont(fontName, sizePx, bold) {
    return (bold ? "bold" : "normal") + " " + sizePx + "px \"" + fontName + "\", sans-serif";
}
function buildNutritionLayoutOfElement(element, textBindings, kind, size, measure) {
    var bindings = textBindings ? textBindings : default_1.DADOS_DEFAULT;
    tabela_nutricional_utils_1.setInformacoesV2PadraoZero(textBindings);
    var nutritionInfo = element.informacoesNutricionais || {};
    var fill = function (template) { return template ? param_utils_1.fillTemplate(template, bindings) : ""; };
    var savedTitle = nutritionInfo.textoInformacaoNutricional || "";
    var content = tabela_nutricional_layout_1.buildNutritionContent({
        title: NORMA_TITLE,
        per100Text: nutritionInfo.textoQt100 || DEFAULT_PER_100_TEXT,
        vdLabel: NORMA_VD_LABEL,
        portion: fill(nutritionInfo.textoQuantidadePorPorcao),
        portionsPerPackage: fill(nutritionInfo.textoQuantidadeEmbalagem),
        householdMeasure: fill(nutritionInfo.textoPorcaoCaseira),
        mandatoryParameters: bindings.parametrosPadroesNutricionalV2 || default_1.PARAMETROS_PADROES_NUTRICIONAL_V2,
        extraParameters: bindings.parametrosExtrasNutricionalV2 || [],
        isReadyToEat: !!tabela_nutricional_utils_1.alimentoProntoParaConsumo(bindings),
        isSimplified: !!bindings.tabelaSimplificada,
        hideNotSignificant: !!nutritionInfo.ocultarZerados,
        footnote: NORMA_VD_NOTE,
        readyToEatNote: NORMA_READY_TO_EAT_NOTE
    });
    return tabela_nutricional_layout_1.layoutNutritionTable({
        kind: kind,
        size: size,
        fontScale: readFontScale(element.fonte.alturaMm),
        xMm: element.posicao.xMm,
        yMm: element.posicao.yMm,
        widthMm: element.dimensoes.larguraMaximaMm,
        content: content,
        showTitle: kind === "tabular" || savedTitle.trim() !== "",
        measure: measure
    });
}
exports.buildNutritionLayoutOfElement = buildNutritionLayoutOfElement;
function drawNutritionTable(ctx, dpi, element, textBindings, kind, size) {
    var mm = mm_1.mmPartial(dpi);
    var pixelsPerMm = mm(1);
    var fontName = element.fonte.nome || DEFAULT_FONT_NAME;
    var measure = function (text, sizeMm, bold) {
        ctx.font = buildCanvasFont(fontName, mm(sizeMm), bold);
        return ctx.measureText(text).width / pixelsPerMm;
    };
    ctx.save();
    var degrees = Number(element.posicao.rotacao) || 0;
    ctx.rotate(degrees * Math.PI / 180);
    var layout = buildNutritionLayoutOfElement(element, textBindings, kind, size, measure);
    ctx.fillStyle = default_1.BLACK;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    layout.rules.forEach(function (rule) {
        ctx.fillRect(Math.round(mm(rule.xMm)), Math.round(mm(rule.yMm)), Math.max(1, Math.round(mm(rule.widthMm))), Math.max(1, Math.round(mm(rule.heightMm))));
    });
    layout.texts.forEach(function (text) {
        ctx.font = buildCanvasFont(fontName, mm(text.sizeMm), text.bold);
        ctx.fillText(text.text, mm(text.xMm), mm(text.baselineMm));
    });
    layout.bullets.forEach(function (bullet) {
        ctx.beginPath();
        ctx.arc(mm(bullet.centerXMm), mm(bullet.centerYMm), mm(bullet.radiusMm), 0, 2 * Math.PI);
        ctx.fill();
    });
    ctx.restore();
}
exports.drawNutritionTable = drawNutritionTable;
//# sourceMappingURL=tabela-nutricional-desenho.js.map