export type NutritionLayoutKind = "tabular" | "linear";
export type NutritionTableSize = "regular" | "compact";

export interface NutritionRow {
    label: string;
    shortLabel?: string;
    unit: string;
    level: number;
    per100: string;
    perPortion: string;
    vd: string | null;
    childrenConnector?: string;
}

export interface NutritionContent {
    title: string;
    portionsPerPackage: string;
    portion: string;
    portionColumnLabel: string;
    per100Label: string;
    vdLabel: string;
    showColunaPor100: boolean;
    rows: NutritionRow[];
    notSignificantNote?: string;
    footnotes: string[];
}

export interface NutritionParameter {
    rotulo: string;
    qt100: string;
    qtPorcao: string;
    valorDiario: string;
}

export interface NutritionContentSource {
    title: string;
    per100Text: string;
    vdLabel: string;
    portion: string;
    portionsPerPackage: string;
    householdMeasure: string;
    mandatoryParameters: NutritionParameter[];
    extraParameters: NutritionParameter[];
    isReadyToEat: boolean;
    isSimplified: boolean;
    hideNotSignificant: boolean;
    footnote: string;
    readyToEatNote: string;
}

export interface TextRun {
    text: string;
    bold: boolean;
}

export interface LaidOutText {
    text: string;
    xMm: number;
    baselineMm: number;
    sizeMm: number;
    bold: boolean;
    align: "left" | "center";
}

export interface LaidOutRule {
    xMm: number;
    yMm: number;
    widthMm: number;
    heightMm: number;
}

export interface LaidOutBullet {
    centerXMm: number;
    centerYMm: number;
    radiusMm: number;
}

export interface NutritionLayout {
    heightMm: number;
    texts: LaidOutText[];
    rules: LaidOutRule[];
    bullets: LaidOutBullet[];
}

export type MeasureTextMm = (text: string, sizeMm: number, bold: boolean) => number;

export interface NutritionLayoutInput {
    kind: NutritionLayoutKind;
    size: NutritionTableSize;
    fontScale: number;
    xMm: number;
    yMm: number;
    widthMm: number;
    content: NutritionContent;
    showTitle: boolean;
    measure: MeasureTextMm;
}

const MILLIMETERS_PER_POINT = 25.4 / 72;
export const THIN_RULE_MM = 0.25;
export const THICK_RULE_MM = 0.5;
const ASCENT_EM = 0.905;
const DESCENT_EM = 0.212;
const INDENT_EM = 0.5;
const CELL_PADDING_X_EM = 0.35;
const CELL_PADDING_Y_EM = 0.05;
const CELL_LINE_HEIGHT = 1.1;
const TITLE_PADDING_Y_EM = 0.2;
const TITLE_LINE_HEIGHT = 1.15;
const PORTIONS_PADDING_Y_EM = 0.15;
const PORTIONS_LINE_HEIGHT = 1.2;
const NOTE_PADDING_Y_EM = 0.15;
const NOTE_LINE_HEIGHT = 1.15;
const LINEAR_PADDING_X_EM = 0.6;
const LINEAR_PADDING_Y_EM = 0.45;
const LINEAR_BODY_LINE_HEIGHT = 1.45;
const LINEAR_TITLE_LINE_HEIGHT = 1.15;
const BULLET = "●";
const BULLET_RADIUS_EM = 0.18;
const COLUMN_FRACTIONS_WITH_100 = [0.46, 0.18, 0.18, 0.18];
const COLUMN_FRACTIONS_WITHOUT_100 = [0.52, 0.25, 0.23];

const FONT_SIZES_PT: { [size: string]: { title: number; portions: number; heading: number; body: number; footnote: number } } = {
    regular: {title: 10, portions: 8, heading: 8, body: 8, footnote: 6},
    compact: {title: 8, portions: 6, heading: 6, body: 6, footnote: 6},
};

const READY_TO_EAT_MARK = "**";
const NOT_SIGNIFICANT_PREFIX = "Não contém quantidades significativas de ";
const INDENT_SPACES_PER_LEVEL = 2;
const DEEPEST_LEVEL = 2;
const ROTULO_PATTERN = /^( *)(.*?)\s*(?:\(([^)]*)\))?\s*$/;
const NUMBER_FOLLOWED_BY_LETTER = /(\d)([a-zA-Z])/g;
const QUANTITY_AND_UNIT = /^\s*([\d.,]+)\s*([^\d\s].*?)?\s*$/;
const SIGNIFICANT_DIGIT = /[1-9]/;
const DEFAULT_PORTION_UNIT = "g";

interface RowPreset {
    label: string;
    shortLabel?: string;
    childrenConnector?: string;
}

const ROW_PRESETS: RowPreset[] = [
    {label: "Valor energético"},
    {label: "Carboidratos", childrenConnector: "dos quais"},
    {label: "Açúcares totais"},
    {label: "Açúcares adicionados", shortLabel: "Aç adicionados"},
    {label: "Proteínas"},
    {label: "Gorduras totais", childrenConnector: "das quais"},
    {label: "Gorduras saturadas", shortLabel: "Gord saturadas"},
    {label: "Gorduras trans", shortLabel: "Gord trans"},
    {label: "Fibras alimentares", shortLabel: "Fibras"},
    {label: "Sódio"},
];

function normalizeLabel(label: string): string {
    return label.trim().toLowerCase();
}

function spaceNumberAndLetter(text: string): string {
    return text.replace(NUMBER_FOLLOWED_BY_LETTER, "$1 $2");
}

function readPortionUnit(portion: string): string {
    const found = QUANTITY_AND_UNIT.exec(portion);
    return found && found[2] ? found[2] : DEFAULT_PORTION_UNIT;
}

function buildPer100Label(per100Text: string, portionUnit: string): string {
    const found = QUANTITY_AND_UNIT.exec(per100Text);
    return found ? `${found[1]} ${portionUnit}` : spaceNumberAndLetter(per100Text);
}

function isNotSignificant(parameter: NutritionParameter): boolean {
    return [parameter.qt100, parameter.qtPorcao, parameter.valorDiario]
        .every((value) => !SIGNIFICANT_DIGIT.test(value || ""));
}

function parseRotulo(rotulo: string): { level: number; label: string; unit: string } {
    const found = ROTULO_PATTERN.exec(rotulo);
    if (!found) {
        return {level: 0, label: rotulo.trim(), unit: ""};
    }
    const level = Math.min(DEEPEST_LEVEL, Math.floor((found[1] || "").length / INDENT_SPACES_PER_LEVEL));
    return {level, label: (found[2] || rotulo).trim(), unit: (found[3] || "").trim()};
}

function buildRow(parameter: NutritionParameter, portionUnit: string): NutritionRow {
    const parsed = parseRotulo(parameter.rotulo);
    const preset = ROW_PRESETS.filter((candidate) => normalizeLabel(candidate.label) === normalizeLabel(parsed.label))[0];
    const dailyValue = (parameter.valorDiario || "").trim();
    const row: NutritionRow = {
        label: preset ? preset.label : parsed.label,
        unit: parsed.unit === DEFAULT_PORTION_UNIT ? portionUnit : parsed.unit,
        level: parsed.level,
        per100: parameter.qt100 || "",
        perPortion: parameter.qtPorcao || "",
        vd: dailyValue === "" ? null : dailyValue,
    };
    if (preset && preset.shortLabel) {
        row.shortLabel = preset.shortLabel;
    }
    if (preset && preset.childrenConnector) {
        row.childrenConnector = preset.childrenConnector;
    }
    if (!preset && parsed.label.indexOf("Vitamina ") === 0) {
        row.shortLabel = `Vit ${parsed.label.slice("Vitamina ".length)}`;
    }
    return row;
}

function joinWithAnd(names: string[]): string {
    if (names.length <= 1) {
        return names.join("");
    }
    return `${names.slice(0, -1).join(", ")} e ${names[names.length - 1]}`;
}

export function buildNutritionContent(source: NutritionContentSource): NutritionContent {
    const portionUnit = readPortionUnit(source.portion);
    const showColunaPor100 = !source.isSimplified;
    const readyToEatMark = source.isReadyToEat ? READY_TO_EAT_MARK : "";
    const hidden = source.hideNotSignificant ? source.mandatoryParameters.filter(isNotSignificant) : [];
    const shownParameters = source.mandatoryParameters
        .filter((parameter) => hidden.indexOf(parameter) < 0)
        .concat(source.extraParameters);
    const portionColumnLabel = spaceNumberAndLetter(source.portion);
    const content: NutritionContent = {
        title: source.title,
        portionsPerPackage: spaceNumberAndLetter(source.portionsPerPackage),
        portion: source.householdMeasure === "" ? portionColumnLabel : `${portionColumnLabel} (${source.householdMeasure})`,
        portionColumnLabel: showColunaPor100 ? portionColumnLabel : `${portionColumnLabel}${readyToEatMark}`,
        per100Label: `${buildPer100Label(source.per100Text, portionUnit)}${showColunaPor100 ? readyToEatMark : ""}`,
        vdLabel: source.vdLabel,
        showColunaPor100,
        rows: shownParameters.map((parameter) => buildRow(parameter, portionUnit)),
        footnotes: [source.footnote].concat(source.isReadyToEat ? [source.readyToEatNote] : []).filter((note) => !!note),
    };
    if (hidden.length > 0) {
        content.notSignificantNote =
            `${NOT_SIGNIFICANT_PREFIX}${joinWithAnd(hidden.map((parameter) => parseRotulo(parameter.rotulo).label))}.`;
    }
    return content;
}

interface WrappedLine {
    runs: TextRun[];
    widthMm: number;
}

function splitRunsIntoWords(runs: TextRun[]): TextRun[][] {
    const words: TextRun[][] = [];
    let currentWord: TextRun[] = [];
    runs.forEach((run) => {
        run.text.split(/(\s+)/).forEach((piece) => {
            if (piece === "") {
                return;
            }
            if (/^\s+$/.test(piece)) {
                if (currentWord.length > 0) {
                    words.push(currentWord);
                    currentWord = [];
                }
                return;
            }
            currentWord.push({text: piece, bold: run.bold});
        });
    });
    if (currentWord.length > 0) {
        words.push(currentWord);
    }
    return words;
}

function measureRuns(runs: TextRun[], sizeMm: number, measure: MeasureTextMm): number {
    return runs.reduce((total, run) => total + measure(run.text, sizeMm, run.bold), 0);
}

export function wrapRuns(runs: TextRun[], maxWidthMm: number, sizeMm: number, measure: MeasureTextMm): WrappedLine[] {
    const lines: WrappedLine[] = [];
    let current: TextRun[] = [];
    splitRunsIntoWords(runs).forEach((word) => {
        const separator: TextRun[] = current.length > 0 ? [{text: " ", bold: word[0].bold}] : [];
        const candidate = current.concat(separator, word);
        if (current.length > 0 && measureRuns(candidate, sizeMm, measure) > maxWidthMm) {
            lines.push({runs: current, widthMm: measureRuns(current, sizeMm, measure)});
            current = word.slice();
        } else {
            current = candidate;
        }
    });
    lines.push({runs: current, widthMm: measureRuns(current, sizeMm, measure)});
    return lines;
}

function mergeRuns(runs: TextRun[]): TextRun[] {
    return runs.reduce((merged: TextRun[], run) => {
        const last = merged[merged.length - 1];
        if (last && last.bold === run.bold) {
            last.text += run.text;
        } else {
            merged.push({text: run.text, bold: run.bold});
        }
        return merged;
    }, []);
}

function readBaselineMm(lineTopMm: number, sizeMm: number, lineHeight: number): number {
    return lineTopMm + (lineHeight * sizeMm - (ASCENT_EM + DESCENT_EM) * sizeMm) / 2 + ASCENT_EM * sizeMm;
}

class LayoutBuilder {
    public texts: LaidOutText[] = [];
    public rules: LaidOutRule[] = [];
    public bullets: LaidOutBullet[] = [];

    constructor(public readonly measure: MeasureTextMm) {}

    public horizontalRule(xMm: number, yMm: number, widthMm: number, thicknessMm: number): number {
        this.rules.push({xMm, yMm, widthMm, heightMm: thicknessMm});
        return yMm + thicknessMm;
    }

    public verticalRule(xMm: number, yMm: number, heightMm: number, thicknessMm: number): void {
        this.rules.push({xMm, yMm, widthMm: thicknessMm, heightMm});
    }

    public paragraph(parameters: {
        runs: TextRun[];
        xMm: number;
        topMm: number;
        widthMm: number;
        sizeMm: number;
        lineHeight: number;
        align: "left" | "center";
    }): number {
        const lines = wrapRuns(parameters.runs, parameters.widthMm, parameters.sizeMm, this.measure);
        let lineTopMm = parameters.topMm;
        lines.forEach((line) => {
            const baselineMm = readBaselineMm(lineTopMm, parameters.sizeMm, parameters.lineHeight);
            let cursorMm = parameters.align === "center"
                ? parameters.xMm + (parameters.widthMm - line.widthMm) / 2
                : parameters.xMm;
            mergeRuns(line.runs).forEach((run) => {
                this.placeRun(run, cursorMm, baselineMm, parameters.sizeMm);
                cursorMm += this.measure(run.text, parameters.sizeMm, run.bold);
            });
            lineTopMm += parameters.lineHeight * parameters.sizeMm;
        });
        return lineTopMm;
    }

    private placeRun(run: TextRun, xMm: number, baselineMm: number, sizeMm: number): void {
        const pieces = run.text.split(BULLET);
        let cursorMm = xMm;
        pieces.forEach((piece, index) => {
            if (piece !== "") {
                this.texts.push({text: piece, xMm: cursorMm, baselineMm, sizeMm, bold: run.bold, align: "left"});
                cursorMm += this.measure(piece, sizeMm, run.bold);
            }
            if (index < pieces.length - 1) {
                const bulletWidthMm = this.measure(BULLET, sizeMm, run.bold);
                this.bullets.push({
                    centerXMm: cursorMm + bulletWidthMm / 2,
                    centerYMm: baselineMm - 0.35 * sizeMm,
                    radiusMm: BULLET_RADIUS_EM * sizeMm,
                });
                cursorMm += bulletWidthMm;
            }
        });
    }
}

function readLabelFit(row: NutritionRow, availableMm: number, sizeMm: number, measure: MeasureTextMm): string {
    const fullText = `${row.label} (${row.unit})`;
    if (measure(fullText, sizeMm, false) <= availableMm || !row.shortLabel) {
        return fullText;
    }
    return `${row.shortLabel} (${row.unit})`;
}

function layoutTabular(input: NutritionLayoutInput, builder: LayoutBuilder): number {
    const sizes = FONT_SIZES_PT[input.size];
    const toMm = (points: number) => points * MILLIMETERS_PER_POINT * input.fontScale;
    const bodyMm = toMm(sizes.body);
    const titleMm = toMm(sizes.title);
    const portionsMm = toMm(sizes.portions);
    const headingMm = toMm(sizes.heading);
    const footnoteMm = toMm(sizes.footnote);
    const content = input.content;
    const innerXMm = input.xMm + THICK_RULE_MM;
    const innerWidthMm = input.widthMm - 2 * THICK_RULE_MM;
    let yMm = builder.horizontalRule(input.xMm, input.yMm, input.widthMm, THICK_RULE_MM);

    const titlePaddingXMm = CELL_PADDING_X_EM * titleMm;
    yMm = builder.paragraph({
        runs: [{text: content.title.toUpperCase(), bold: true}],
        xMm: innerXMm + titlePaddingXMm,
        topMm: yMm + TITLE_PADDING_Y_EM * titleMm,
        widthMm: innerWidthMm - 2 * titlePaddingXMm,
        sizeMm: titleMm,
        lineHeight: TITLE_LINE_HEIGHT,
        align: "center",
    }) + TITLE_PADDING_Y_EM * titleMm;
    yMm = builder.horizontalRule(innerXMm, yMm, innerWidthMm, THIN_RULE_MM);

    const portionsPaddingXMm = CELL_PADDING_X_EM * portionsMm;
    yMm += PORTIONS_PADDING_Y_EM * portionsMm;
    [`Porções por embalagem: ${content.portionsPerPackage}`, `Porção: ${content.portion}`].forEach((line, index) => {
        if (index > 0) {
            yMm = builder.horizontalRule(innerXMm + portionsPaddingXMm, yMm, innerWidthMm - 2 * portionsPaddingXMm, THIN_RULE_MM);
        }
        yMm = builder.paragraph({
            runs: [{text: line, bold: false}],
            xMm: innerXMm + portionsPaddingXMm,
            topMm: yMm,
            widthMm: innerWidthMm - 2 * portionsPaddingXMm,
            sizeMm: portionsMm,
            lineHeight: PORTIONS_LINE_HEIGHT,
            align: "left",
        });
    });
    yMm += PORTIONS_PADDING_Y_EM * portionsMm;
    yMm = builder.horizontalRule(innerXMm, yMm, innerWidthMm, THICK_RULE_MM);

    const fractions = content.showColunaPor100 ? COLUMN_FRACTIONS_WITH_100 : COLUMN_FRACTIONS_WITHOUT_100;
    const columnLeftsMm: number[] = [];
    fractions.reduce((leftMm, fraction) => {
        columnLeftsMm.push(leftMm);
        return leftMm + fraction * innerWidthMm;
    }, innerXMm);
    const columnWidthsMm = fractions.map((fraction) => fraction * innerWidthMm);
    const headers = (content.showColunaPor100 ? [content.per100Label] : [])
        .concat([content.portionColumnLabel, content.vdLabel]);
    const tableTopMm = yMm;

    const headingRowHeightMm = 2 * CELL_PADDING_Y_EM * headingMm + CELL_LINE_HEIGHT * headingMm;
    headers.forEach((header, index) => {
        const column = index + 1;
        const paddingXMm = CELL_PADDING_X_EM * headingMm;
        builder.paragraph({
            runs: [{text: header, bold: true}],
            xMm: columnLeftsMm[column] + paddingXMm,
            topMm: yMm + CELL_PADDING_Y_EM * headingMm,
            widthMm: Math.max(columnWidthsMm[column] - 2 * paddingXMm, builder.measure(header, headingMm, true)),
            sizeMm: headingMm,
            lineHeight: CELL_LINE_HEIGHT,
            align: "center",
        });
    });
    yMm += headingRowHeightMm;
    yMm = builder.horizontalRule(innerXMm, yMm, innerWidthMm, THICK_RULE_MM);

    content.rows.forEach((row, rowIndex) => {
        const paddingXMm = CELL_PADDING_X_EM * bodyMm;
        const labelXMm = columnLeftsMm[0] + paddingXMm + row.level * INDENT_EM * bodyMm;
        const labelWidthMm = columnLeftsMm[0] + columnWidthsMm[0] - paddingXMm - labelXMm;
        const rowTopMm = yMm;
        const labelBottomMm = builder.paragraph({
            runs: [{text: readLabelFit(row, labelWidthMm, bodyMm, builder.measure), bold: false}],
            xMm: labelXMm,
            topMm: rowTopMm + CELL_PADDING_Y_EM * bodyMm,
            widthMm: labelWidthMm,
            sizeMm: bodyMm,
            lineHeight: CELL_LINE_HEIGHT,
            align: "left",
        });
        const values = (content.showColunaPor100 ? [row.per100] : []).concat([row.perPortion, row.vd === null ? "" : row.vd]);
        values.forEach((value, index) => {
            const column = index + 1;
            builder.paragraph({
                runs: [{text: value, bold: false}],
                xMm: columnLeftsMm[column] + paddingXMm,
                topMm: rowTopMm + CELL_PADDING_Y_EM * bodyMm,
                widthMm: columnWidthsMm[column] - 2 * paddingXMm,
                sizeMm: bodyMm,
                lineHeight: CELL_LINE_HEIGHT,
                align: "center",
            });
        });
        yMm = labelBottomMm + CELL_PADDING_Y_EM * bodyMm;
        if (rowIndex < content.rows.length - 1) {
            yMm = builder.horizontalRule(innerXMm, yMm, innerWidthMm, THIN_RULE_MM);
        }
    });

    columnLeftsMm.slice(1).forEach((leftMm, index) => {
        builder.verticalRule(leftMm, tableTopMm, yMm - tableTopMm, index === 0 ? THICK_RULE_MM : THIN_RULE_MM);
    });

    if (content.notSignificantNote !== undefined) {
        yMm = builder.horizontalRule(innerXMm, yMm, innerWidthMm, THIN_RULE_MM);
        const paddingXMm = CELL_PADDING_X_EM * bodyMm;
        yMm = builder.paragraph({
            runs: [{text: content.notSignificantNote, bold: false}],
            xMm: innerXMm + paddingXMm,
            topMm: yMm + NOTE_PADDING_Y_EM * bodyMm,
            widthMm: innerWidthMm - 2 * paddingXMm,
            sizeMm: bodyMm,
            lineHeight: NOTE_LINE_HEIGHT,
            align: "left",
        }) + NOTE_PADDING_Y_EM * bodyMm;
    }

    if (content.footnotes.length > 0) {
        yMm = builder.horizontalRule(innerXMm, yMm, innerWidthMm, THICK_RULE_MM);
        const paddingXMm = CELL_PADDING_X_EM * footnoteMm;
        yMm += NOTE_PADDING_Y_EM * footnoteMm;
        content.footnotes.forEach((footnote) => {
            yMm = builder.paragraph({
                runs: [{text: footnote, bold: false}],
                xMm: innerXMm + paddingXMm,
                topMm: yMm,
                widthMm: innerWidthMm - 2 * paddingXMm,
                sizeMm: footnoteMm,
                lineHeight: NOTE_LINE_HEIGHT,
                align: "left",
            });
        });
        yMm += NOTE_PADDING_Y_EM * footnoteMm;
    }
    return yMm;
}

export function buildLinearBodyRuns(content: NutritionContent): TextRun[] {
    const runs: TextRun[] = [
        {text: `Por ${content.per100Label} (`, bold: false},
        {text: content.portionColumnLabel, bold: true},
        {text: ", %VD*): ", bold: false},
    ];
    let currentParent: NutritionRow | null = null;
    let isFirstChildOfCurrentParent = false;
    content.rows.forEach((row, index) => {
        if (row.level === 0) {
            if (index > 0) {
                runs.push({text: ` ${BULLET} `, bold: false});
            }
            currentParent = row;
            isFirstChildOfCurrentParent = true;
        } else if (currentParent) {
            if (isFirstChildOfCurrentParent) {
                runs.push({text: `, ${currentParent.childrenConnector || "dos quais"}: `, bold: false});
                isFirstChildOfCurrentParent = false;
            } else {
                runs.push({text: ", ", bold: false});
            }
        }
        runs.push({text: `${row.label} ${row.per100} ${row.unit} (`, bold: false});
        runs.push({text: `${row.perPortion} ${row.unit}`, bold: true});
        if (row.vd !== null) {
            runs.push({text: ", ", bold: false});
            runs.push({text: `${row.vd}%`, bold: true});
        }
        runs.push({text: ")", bold: false});
    });
    runs.push({text: ".", bold: false});
    return runs;
}

function layoutLinear(input: NutritionLayoutInput, builder: LayoutBuilder): number {
    const sizes = FONT_SIZES_PT[input.size];
    const toMm = (points: number) => points * MILLIMETERS_PER_POINT * input.fontScale;
    const bodyMm = toMm(sizes.body);
    const titleMm = toMm(sizes.title);
    const portionsMm = toMm(sizes.portions);
    const footnoteMm = toMm(sizes.footnote);
    const content = input.content;
    const innerXMm = input.xMm + THICK_RULE_MM;
    const innerWidthMm = input.widthMm - 2 * THICK_RULE_MM;
    let yMm = builder.horizontalRule(input.xMm, input.yMm, input.widthMm, THICK_RULE_MM);

    const block = (runs: TextRun[], sizeMm: number, lineHeight: number) => {
        const paddingXMm = LINEAR_PADDING_X_EM * sizeMm;
        return builder.paragraph({
            runs,
            xMm: innerXMm + paddingXMm,
            topMm: yMm + LINEAR_PADDING_Y_EM * sizeMm,
            widthMm: innerWidthMm - 2 * paddingXMm,
            sizeMm,
            lineHeight,
            align: "left",
        }) + LINEAR_PADDING_Y_EM * sizeMm;
    };

    if (input.showTitle) {
        yMm = block([{text: content.title.toUpperCase(), bold: true}], titleMm, LINEAR_TITLE_LINE_HEIGHT);
        yMm = builder.horizontalRule(innerXMm, yMm, innerWidthMm, THIN_RULE_MM);
    }
    yMm = block([{
        text: `Porções por embalagem: ${content.portionsPerPackage} ${BULLET} Porção: ${content.portion}`,
        bold: false,
    }], portionsMm, LINEAR_TITLE_LINE_HEIGHT);
    yMm = builder.horizontalRule(innerXMm, yMm, innerWidthMm, THICK_RULE_MM);
    yMm = block(buildLinearBodyRuns(content), bodyMm, LINEAR_BODY_LINE_HEIGHT);
    if (content.notSignificantNote !== undefined) {
        yMm = builder.horizontalRule(innerXMm, yMm, innerWidthMm, THIN_RULE_MM);
        yMm = block([{text: content.notSignificantNote, bold: false}], bodyMm, LINEAR_BODY_LINE_HEIGHT);
    }
    if (content.footnotes.length > 0) {
        yMm = builder.horizontalRule(innerXMm, yMm, innerWidthMm, THIN_RULE_MM);
        const paddingXMm = LINEAR_PADDING_X_EM * footnoteMm;
        yMm += LINEAR_PADDING_Y_EM * footnoteMm;
        content.footnotes.forEach((footnote) => {
            yMm = builder.paragraph({
                runs: [{text: footnote, bold: false}],
                xMm: innerXMm + paddingXMm,
                topMm: yMm,
                widthMm: innerWidthMm - 2 * paddingXMm,
                sizeMm: footnoteMm,
                lineHeight: NOTE_LINE_HEIGHT,
                align: "left",
            });
        });
        yMm += LINEAR_PADDING_Y_EM * footnoteMm;
    }
    return yMm;
}

export function layoutNutritionTable(input: NutritionLayoutInput): NutritionLayout {
    const builder = new LayoutBuilder(input.measure);
    const contentBottomMm = input.kind === "linear" ? layoutLinear(input, builder) : layoutTabular(input, builder);
    builder.horizontalRule(input.xMm, contentBottomMm, input.widthMm, THICK_RULE_MM);
    const bottomMm = contentBottomMm + THICK_RULE_MM;
    builder.verticalRule(input.xMm, input.yMm, bottomMm - input.yMm, THICK_RULE_MM);
    builder.verticalRule(input.xMm + input.widthMm - THICK_RULE_MM, input.yMm, bottomMm - input.yMm, THICK_RULE_MM);
    return {
        heightMm: bottomMm - input.yMm,
        texts: builder.texts,
        rules: builder.rules,
        bullets: builder.bullets,
    };
}
