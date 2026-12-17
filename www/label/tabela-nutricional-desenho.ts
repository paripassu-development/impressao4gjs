import {fillTemplate} from "../core/util/param-utils";
import {alimentoProntoParaConsumo, setInformacoesV2PadraoZero} from "../core/util/tabela-nutricional-utils";
import {BLACK, DADOS_DEFAULT, PARAMETROS_PADROES_NUTRICIONAL_V2} from "../default";
import {mmPartial} from "./mm";
import {
    buildNutritionContent,
    layoutNutritionTable,
    MeasureTextMm,
    NutritionLayout,
    NutritionLayoutKind,
    NutritionTableSize,
} from "./tabela-nutricional-layout";

const TABLE_FONT_HEIGHT_AT_SCALE_ONE_MM = 2.1;
const NORMA_TITLE = "Informação nutricional";
const DEFAULT_PER_100_TEXT = "100g";
const NORMA_VD_LABEL = "%VD*";
const NORMA_VD_NOTE = "*Percentual de valores diários fornecidos pela porção.";
const NORMA_READY_TO_EAT_NOTE = "**No alimento pronto para o consumo.";
const DEFAULT_FONT_NAME = "arial";
export const DESENHO_DA_TABELA_DO_EDITOR = "editor";

export function usesTabelaDoEditor(model: { etiqueta?: { desenhoDaTabelaNutricional?: string } }): boolean {
    return !!model && !!model.etiqueta && model.etiqueta.desenhoDaTabelaNutricional === DESENHO_DA_TABELA_DO_EDITOR;
}

export interface NutritionTableElement {
    posicao: { xMm: number; yMm: number; rotacao?: number | string };
    dimensoes: { larguraMaximaMm: number };
    fonte: { nome: string; alturaMm: number };
    informacoesNutricionais?: { [field: string]: any };
    informacoesAdicionais?: { [field: string]: any };
}

function readFontScale(alturaMm: number): number {
    return alturaMm > 0 ? alturaMm / TABLE_FONT_HEIGHT_AT_SCALE_ONE_MM : 1;
}

function buildCanvasFont(fontName: string, sizePx: number, bold: boolean): string {
    return `${bold ? "bold" : "normal"} ${sizePx}px "${fontName}", sans-serif`;
}

export function buildNutritionLayoutOfElement(
    element: NutritionTableElement,
    textBindings: any,
    kind: NutritionLayoutKind,
    size: NutritionTableSize,
    measure: MeasureTextMm,
): NutritionLayout {
    const bindings = textBindings ? textBindings : DADOS_DEFAULT;
    setInformacoesV2PadraoZero(textBindings);
    const nutritionInfo = element.informacoesNutricionais || {};
    const fill = (template: string | undefined) => template ? fillTemplate(template, bindings) : "";
    const savedTitle: string = nutritionInfo.textoInformacaoNutricional || "";
    const content = buildNutritionContent({
        title: NORMA_TITLE,
        per100Text: nutritionInfo.textoQt100 || DEFAULT_PER_100_TEXT,
        vdLabel: NORMA_VD_LABEL,
        portion: fill(nutritionInfo.textoQuantidadePorPorcao),
        portionsPerPackage: fill(nutritionInfo.textoQuantidadeEmbalagem),
        householdMeasure: fill(nutritionInfo.textoPorcaoCaseira),
        mandatoryParameters: bindings.parametrosPadroesNutricionalV2 || PARAMETROS_PADROES_NUTRICIONAL_V2,
        extraParameters: bindings.parametrosExtrasNutricionalV2 || [],
        isReadyToEat: !!alimentoProntoParaConsumo(bindings),
        isSimplified: !!bindings.tabelaSimplificada,
        hideNotSignificant: !!nutritionInfo.ocultarZerados,
        footnote: NORMA_VD_NOTE,
        readyToEatNote: NORMA_READY_TO_EAT_NOTE,
    });
    return layoutNutritionTable({
        kind,
        size,
        fontScale: readFontScale(element.fonte.alturaMm),
        xMm: element.posicao.xMm,
        yMm: element.posicao.yMm,
        widthMm: element.dimensoes.larguraMaximaMm,
        content,
        showTitle: kind === "tabular" || savedTitle.trim() !== "",
        measure,
    });
}

export function drawNutritionTable(
    ctx: CanvasRenderingContext2D,
    dpi: number,
    element: NutritionTableElement,
    textBindings: any,
    kind: NutritionLayoutKind,
    size: NutritionTableSize,
): void {
    const mm = mmPartial(dpi);
    const pixelsPerMm = mm(1);
    const fontName = element.fonte.nome || DEFAULT_FONT_NAME;
    const measure: MeasureTextMm = (text, sizeMm, bold) => {
        ctx.font = buildCanvasFont(fontName, mm(sizeMm), bold);
        return ctx.measureText(text).width / pixelsPerMm;
    };

    ctx.save();
    const degrees = Number(element.posicao.rotacao) || 0;
    ctx.rotate(degrees * Math.PI / 180);
    const layout = buildNutritionLayoutOfElement(element, textBindings, kind, size, measure);

    ctx.fillStyle = BLACK;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    layout.rules.forEach((rule) => {
        ctx.fillRect(
            Math.round(mm(rule.xMm)),
            Math.round(mm(rule.yMm)),
            Math.max(1, Math.round(mm(rule.widthMm))),
            Math.max(1, Math.round(mm(rule.heightMm))),
        );
    });
    layout.texts.forEach((text) => {
        ctx.font = buildCanvasFont(fontName, mm(text.sizeMm), text.bold);
        ctx.fillText(text.text, mm(text.xMm), mm(text.baselineMm));
    });
    layout.bullets.forEach((bullet) => {
        ctx.beginPath();
        ctx.arc(mm(bullet.centerXMm), mm(bullet.centerYMm), mm(bullet.radiusMm), 0, 2 * Math.PI);
        ctx.fill();
    });
    ctx.restore();
}
