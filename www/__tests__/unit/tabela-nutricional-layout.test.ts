import {DADOS_DEFAULT} from "../../default";
import {buildNutritionLayoutOfElement, NutritionTableElement, usesTabelaDoEditor} from "../../label/tabela-nutricional-desenho";
import {
    buildLinearBodyRuns,
    buildNutritionContent,
    LaidOutRule,
    LaidOutText,
    MeasureTextMm,
    NutritionLayout,
    NutritionLayoutKind,
    NutritionTableSize,
    wrapRuns,
} from "../../label/tabela-nutricional-layout";

const CHARACTER_WIDTH_EM = 0.55;
const BOLD_FACTOR = 1.1;
const measure: MeasureTextMm = (text, sizeMm, bold) => text.length * CHARACTER_WIDTH_EM * sizeMm * (bold ? BOLD_FACTOR : 1);
const ASCENT_EM = 0.905;
const DESCENT_EM = 0.212;
const EPSILON_MM = 0.001;

function element(larguraMaximaMm: number, alturaMm: number, overrides: any = {}): NutritionTableElement {
    return {
        posicao: {xMm: 3, yMm: 4},
        dimensoes: {larguraMaximaMm},
        fonte: {nome: "arial", alturaMm},
        informacoesNutricionais: {
            textoInformacaoNutricional: "INFORMAÇÃO NUTRICIONAL",
            textoQt100: "100g",
            textoAbreviadoValorDiario: "%VD*",
            textoQuantidadePorPorcao: "{{{porcaoNutricionalV2}}}",
            textoQuantidadeEmbalagem: "{{{porcoesPorEmbalagem}}}",
            textoPorcaoCaseira: "{{{medidaCaseiraNutricionalV2}}}",
            ocultarZerados: false,
            ...overrides,
        },
        informacoesAdicionais: {
            texto: "*Percentual de valores diários fornecidos pela porção.",
            textoAlimentoProntoParaConsumo: "**No alimento pronto para consumo.",
            caracteresPorLinha: 70,
        },
    };
}

function bindings(overrides: any = {}): any {
    return {...JSON.parse(JSON.stringify(DADOS_DEFAULT)), ...overrides};
}

function layoutOf(kind: NutritionLayoutKind, size: NutritionTableSize, larguraMm: number, alturaMm: number,
                  textBindings: any = bindings(), overrides: any = {}): NutritionLayout {
    return buildNutritionLayoutOfElement(element(larguraMm, alturaMm, overrides), textBindings, kind, size, measure);
}

function textBox(text: LaidOutText) {
    const width = measure(text.text, text.sizeMm, text.bold);
    return {
        left: text.xMm,
        right: text.xMm + width,
        top: text.baselineMm - ASCENT_EM * text.sizeMm,
        bottom: text.baselineMm + DESCENT_EM * text.sizeMm,
    };
}

function overlaps(text: LaidOutText, rule: LaidOutRule): boolean {
    const box = textBox(text);
    return box.left < rule.xMm + rule.widthMm - EPSILON_MM && rule.xMm < box.right - EPSILON_MM
        && box.top < rule.yMm + rule.heightMm - EPSILON_MM && rule.yMm < box.bottom - EPSILON_MM;
}

function findText(layout: NutritionLayout, fragment: string): LaidOutText[] {
    return layout.texts.filter((text) => text.text.indexOf(fragment) >= 0);
}

const SCENARIOS: Array<[NutritionLayoutKind, NutritionTableSize, number]> = [
    ["tabular", "regular", 98],
    ["tabular", "compact", 70],
    ["linear", "compact", 28],
    ["linear", "compact", 86.4],
];

describe("layout das tabelas nutricionais na impressao", () => {
    SCENARIOS.forEach(([kind, size, larguraMm]) => {
        [2.1, 2.94, 4.2].forEach((alturaMm) => {
            const larguraQueOEditorDeixaMm = larguraMm * alturaMm / 2.1;
            it(`${kind} ${size} ${larguraQueOEditorDeixaMm} mm com letra de ${alturaMm} mm: nenhuma linha passa por cima de texto`, () => {
                const layout = layoutOf(kind, size, larguraQueOEditorDeixaMm, alturaMm);
                const crossed = layout.texts.filter((text) => layout.rules.some((rule) => overlaps(text, rule)));
                expect(crossed.map((text) => text.text)).toEqual([]);
            });
        });
    });

    it("a tabela cresce com a letra, em vez de encavalar as linhas", () => {
        const heights = [2.1, 2.94, 4.2].map((alturaMm) => layoutOf("tabular", "regular", 98, alturaMm).heightMm);
        expect(heights[1]).toBeGreaterThan(heights[0]);
        expect(heights[2]).toBeGreaterThan(heights[1]);
    });

    it("todo texto da vertical fica dentro da largura da tabela", () => {
        const layout = layoutOf("tabular", "regular", 98, 2.1);
        layout.texts.forEach((text) => {
            const box = textBox(text);
            expect(box.left).toBeGreaterThanOrEqual(3);
            expect(box.right).toBeLessThanOrEqual(3 + 98);
        });
    });

    it("os cabecalhos das colunas nao se encostam", () => {
        const layout = layoutOf("tabular", "regular", 98, 2.1);
        const headers = ["100 g**", "100 g", "%VD*"].map((label) => layout.texts.filter((text) => text.text === label && text.bold)[0]);
        expect(headers.every((header) => header !== undefined)).toBe(true);
        for (let index = 1; index < headers.length; index += 1) {
            expect(textBox(headers[index]).left).toBeGreaterThan(textBox(headers[index - 1]).right);
        }
    });

    it("porcoes por embalagem e porcao ficam em linhas separadas, sem sobrepor", () => {
        const layout = layoutOf("tabular", "regular", 98, 2.1);
        const [porcoes] = findText(layout, "Porções por embalagem");
        const [porcao] = findText(layout, "Porção:");
        expect(textBox(porcao).top).toBeGreaterThan(textBox(porcoes).bottom);
    });

    it("o texto e preenchido em negrito so no titulo, no cabecalho e nos valores da porcao na linear", () => {
        const linear = layoutOf("linear", "compact", 86.4, 2.1);
        const boldTexts = linear.texts.filter((text) => text.bold).map((text) => text.text);
        expect(boldTexts).toContain("126 kcal");
        expect(boldTexts.some((text) => text.indexOf("Valor energético") >= 0)).toBe(false);
    });

    it("a linear estreita quebra o titulo e mantem a porcao", () => {
        const layout = layoutOf("linear", "compact", 28, 2.1);
        expect(findText(layout, "INFORMAÇÃO").length).toBe(1);
        expect(findText(layout, "NUTRICIONAL").length).toBe(1);
        expect(findText(layout, "INFORMAÇÃO")[0].baselineMm).toBeLessThan(findText(layout, "NUTRICIONAL")[0].baselineMm);
        expect(layout.texts.map((text) => text.text).join(" ")).toContain("Porção:");
        expect(layout.bullets.length).toBeGreaterThan(0);
    });

    it("a linear sem titulo gravado nao desenha o titulo", () => {
        const layout = layoutOf("linear", "compact", 86.4, 2.1, bindings(), {textoInformacaoNutricional: ""});
        expect(findText(layout, "INFORMAÇÃO").length).toBe(0);
    });

    it("tabela simplificada nao tem a coluna de 100 g e marca a porcao de pronto para consumo", () => {
        const layout = layoutOf("tabular", "regular", 98, 2.1, bindings({tabelaSimplificada: true, alimentoProntoParaConsumo: true}));
        const headers = layout.texts.filter((text) => text.bold).map((text) => text.text);
        expect(headers).toContain("100 g**");
        expect(headers.filter((text) => text === "100 g").length).toBe(0);
    });

    it("ocultar zerados tira a linha e escreve a nota de quantidades nao significativas", () => {
        const layout = layoutOf("tabular", "compact", 70, 2.1, bindings(), {ocultarZerados: true});
        const allText = layout.texts.map((text) => text.text).join(" ");
        expect(allText).toContain("Não contém quantidades");
    });

    it("sem pronto para consumo nao escreve a nota do pronto para consumo", () => {
        const layout = layoutOf("tabular", "compact", 70, 2.1, bindings({alimentoProntoParaConsumo: false}));
        expect(findText(layout, "**No alimento").length).toBe(0);
        expect(findText(layout, "100 g**").length).toBe(0);
    });
});

describe("quebra de linha com trechos em negrito", () => {
    it("nao quebra entre o parentese e o numero em negrito colado nele", () => {
        const lines = wrapRuns([{text: "Sódio 600 mg (", bold: false}, {text: "150 mg", bold: true}], 9, 1, measure);
        const lineTexts = lines.map((line) => line.runs.map((run) => run.text).join(""));
        expect(lineTexts.some((line) => /\($/.test(line))).toBe(false);
    });

    it("o texto linear tem espaco entre as palavras e nenhum espaco antes da virgula", () => {
        const content = buildNutritionContent({
            title: "Informação nutricional", per100Text: "100g", vdLabel: "%VD*", portion: "100g", portionsPerPackage: "45g",
            householdMeasure: "2 xícaras", mandatoryParameters: DADOS_DEFAULT.parametrosPadroesNutricionalV2,
            extraParameters: [], isReadyToEat: false, isSimplified: false, hideNotSignificant: false, footnote: "", readyToEatNote: "",
        });
        const text = buildLinearBodyRuns(content).map((run) => run.text).join("");
        expect(text).toContain("Valor energético 505 kcal (126 kcal, 6%)");
        expect(text).toContain("dos quais: Açúcares totais");
        expect(text).not.toMatch(/ ,/);
        expect(text).not.toMatch(/\( /);
    });
});

describe("qual desenho da tabela a etiqueta usa", () => {
    it("so a etiqueta marcada com o desenho do editor usa o desenho novo", () => {
        expect(usesTabelaDoEditor({etiqueta: {desenhoDaTabelaNutricional: "editor"}})).toBe(true);
        expect(usesTabelaDoEditor({etiqueta: {}})).toBe(false);
        expect(usesTabelaDoEditor({etiqueta: {desenhoDaTabelaNutricional: "antigo"}})).toBe(false);
        expect(usesTabelaDoEditor({})).toBe(false);
    });
});

describe("os textos da tabela no desenho do editor seguem a norma, nao o que ficou gravado", () => {
    const customized = {
        textoInformacaoNutricional: "TABELA DO CLIENTE",
        textoAbreviadoValorDiario: "%VD(*)",
    };

    function allTextOf(layout: NutritionLayout): string {
        return layout.texts.map((text) => text.text).join(" ");
    }

    it("escreve a nota de pronto para consumo com o artigo, como a RDC 429 e o editor", () => {
        const layout = layoutOf("tabular", "compact", 70, 2.1, bindings({alimentoProntoParaConsumo: true}));
        expect(allTextOf(layout)).toContain("**No alimento pronto para o consumo.");
    });

    it("ignora titulo, %VD e rodape proprios gravados pelo 4G", () => {
        const element4G = element(70, 2.1, customized);
        element4G.informacoesAdicionais = {
            texto: "*Percentual de valores diários fornecidos pela porção. Não contém Glúten. Manter sob refrigeração.",
            textoAlimentoProntoParaConsumo: "**No alimento pronto para consumo.",
        };
        const layout = buildNutritionLayoutOfElement(element4G, bindings({alimentoProntoParaConsumo: true}), "tabular", "compact", measure);
        const text = allTextOf(layout);

        expect(text).toContain("INFORMAÇÃO");
        expect(text).not.toContain("CLIENTE");
        expect(text).toContain("%VD*");
        expect(text).not.toContain("%VD(*)");
        expect(text).not.toContain("Glúten");
        expect(layout.heightMm).toBeCloseTo(layoutOf("tabular", "compact", 70, 2.1, bindings({alimentoProntoParaConsumo: true})).heightMm, 6);
    });
});
