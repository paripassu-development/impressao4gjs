"use strict";
exports.__esModule = true;
var MILLIMETERS_PER_POINT = 25.4 / 72;
exports.THIN_RULE_MM = 0.25;
exports.THICK_RULE_MM = 0.5;
var ASCENT_EM = 0.905;
var DESCENT_EM = 0.212;
var INDENT_EM = 0.5;
var CELL_PADDING_X_EM = 0.35;
var CELL_PADDING_Y_EM = 0.05;
var CELL_LINE_HEIGHT = 1.1;
var TITLE_PADDING_Y_EM = 0.2;
var TITLE_LINE_HEIGHT = 1.15;
var PORTIONS_PADDING_Y_EM = 0.15;
var PORTIONS_LINE_HEIGHT = 1.2;
var NOTE_PADDING_Y_EM = 0.15;
var NOTE_LINE_HEIGHT = 1.15;
var LINEAR_PADDING_X_EM = 0.6;
var LINEAR_PADDING_Y_EM = 0.45;
var LINEAR_BODY_LINE_HEIGHT = 1.45;
var LINEAR_TITLE_LINE_HEIGHT = 1.15;
var BULLET = "●";
var BULLET_RADIUS_EM = 0.18;
var COLUMN_FRACTIONS_WITH_100 = [0.46, 0.18, 0.18, 0.18];
var COLUMN_FRACTIONS_WITHOUT_100 = [0.52, 0.25, 0.23];
var FONT_SIZES_PT = {
    regular: { title: 10, portions: 8, heading: 8, body: 8, footnote: 6 },
    compact: { title: 8, portions: 6, heading: 6, body: 6, footnote: 6 }
};
var READY_TO_EAT_MARK = "**";
var NOT_SIGNIFICANT_PREFIX = "Não contém quantidades significativas de ";
var INDENT_SPACES_PER_LEVEL = 2;
var DEEPEST_LEVEL = 2;
var ROTULO_PATTERN = /^( *)(.*?)\s*(?:\(([^)]*)\))?\s*$/;
var NUMBER_FOLLOWED_BY_LETTER = /(\d)([a-zA-Z])/g;
var QUANTITY_AND_UNIT = /^\s*([\d.,]+)\s*([^\d\s].*?)?\s*$/;
var SIGNIFICANT_DIGIT = /[1-9]/;
var DEFAULT_PORTION_UNIT = "g";
var ROW_PRESETS = [
    { label: "Valor energético" },
    { label: "Carboidratos", childrenConnector: "dos quais" },
    { label: "Açúcares totais" },
    { label: "Açúcares adicionados", shortLabel: "Aç adicionados" },
    { label: "Proteínas" },
    { label: "Gorduras totais", childrenConnector: "das quais" },
    { label: "Gorduras saturadas", shortLabel: "Gord saturadas" },
    { label: "Gorduras trans", shortLabel: "Gord trans" },
    { label: "Fibras alimentares", shortLabel: "Fibras" },
    { label: "Sódio" },
];
function normalizeLabel(label) {
    return label.trim().toLowerCase();
}
function spaceNumberAndLetter(text) {
    return text.replace(NUMBER_FOLLOWED_BY_LETTER, "$1 $2");
}
function readPortionUnit(portion) {
    var found = QUANTITY_AND_UNIT.exec(portion);
    return found && found[2] ? found[2] : DEFAULT_PORTION_UNIT;
}
function buildPer100Label(per100Text, portionUnit) {
    var found = QUANTITY_AND_UNIT.exec(per100Text);
    return found ? found[1] + " " + portionUnit : spaceNumberAndLetter(per100Text);
}
function isNotSignificant(parameter) {
    return [parameter.qt100, parameter.qtPorcao, parameter.valorDiario]
        .every(function (value) { return !SIGNIFICANT_DIGIT.test(value || ""); });
}
function parseRotulo(rotulo) {
    var found = ROTULO_PATTERN.exec(rotulo);
    if (!found) {
        return { level: 0, label: rotulo.trim(), unit: "" };
    }
    var level = Math.min(DEEPEST_LEVEL, Math.floor((found[1] || "").length / INDENT_SPACES_PER_LEVEL));
    return { level: level, label: (found[2] || rotulo).trim(), unit: (found[3] || "").trim() };
}
function buildRow(parameter, portionUnit) {
    var parsed = parseRotulo(parameter.rotulo);
    var preset = ROW_PRESETS.filter(function (candidate) { return normalizeLabel(candidate.label) === normalizeLabel(parsed.label); })[0];
    var dailyValue = (parameter.valorDiario || "").trim();
    var row = {
        label: preset ? preset.label : parsed.label,
        unit: parsed.unit === DEFAULT_PORTION_UNIT ? portionUnit : parsed.unit,
        level: parsed.level,
        per100: parameter.qt100 || "",
        perPortion: parameter.qtPorcao || "",
        vd: dailyValue === "" ? null : dailyValue
    };
    if (preset && preset.shortLabel) {
        row.shortLabel = preset.shortLabel;
    }
    if (preset && preset.childrenConnector) {
        row.childrenConnector = preset.childrenConnector;
    }
    if (!preset && parsed.label.indexOf("Vitamina ") === 0) {
        row.shortLabel = "Vit " + parsed.label.slice("Vitamina ".length);
    }
    return row;
}
function joinWithAnd(names) {
    if (names.length <= 1) {
        return names.join("");
    }
    return names.slice(0, -1).join(", ") + " e " + names[names.length - 1];
}
function buildNutritionContent(source) {
    var portionUnit = readPortionUnit(source.portion);
    var showColunaPor100 = !source.isSimplified;
    var readyToEatMark = source.isReadyToEat ? READY_TO_EAT_MARK : "";
    var hidden = source.hideNotSignificant ? source.mandatoryParameters.filter(isNotSignificant) : [];
    var shownParameters = source.mandatoryParameters
        .filter(function (parameter) { return hidden.indexOf(parameter) < 0; })
        .concat(source.extraParameters);
    var portionColumnLabel = spaceNumberAndLetter(source.portion);
    var content = {
        title: source.title,
        portionsPerPackage: spaceNumberAndLetter(source.portionsPerPackage),
        portion: source.householdMeasure === "" ? portionColumnLabel : portionColumnLabel + " (" + source.householdMeasure + ")",
        portionColumnLabel: showColunaPor100 ? portionColumnLabel : "" + portionColumnLabel + readyToEatMark,
        per100Label: "" + buildPer100Label(source.per100Text, portionUnit) + (showColunaPor100 ? readyToEatMark : ""),
        vdLabel: source.vdLabel,
        showColunaPor100: showColunaPor100,
        rows: shownParameters.map(function (parameter) { return buildRow(parameter, portionUnit); }),
        footnotes: [source.footnote].concat(source.isReadyToEat ? [source.readyToEatNote] : []).filter(function (note) { return !!note; })
    };
    if (hidden.length > 0) {
        content.notSignificantNote =
            "" + NOT_SIGNIFICANT_PREFIX + joinWithAnd(hidden.map(function (parameter) { return parseRotulo(parameter.rotulo).label; })) + ".";
    }
    return content;
}
exports.buildNutritionContent = buildNutritionContent;
function splitRunsIntoWords(runs) {
    var words = [];
    var currentWord = [];
    runs.forEach(function (run) {
        run.text.split(/(\s+)/).forEach(function (piece) {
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
            currentWord.push({ text: piece, bold: run.bold });
        });
    });
    if (currentWord.length > 0) {
        words.push(currentWord);
    }
    return words;
}
function measureRuns(runs, sizeMm, measure) {
    return runs.reduce(function (total, run) { return total + measure(run.text, sizeMm, run.bold); }, 0);
}
function wrapRuns(runs, maxWidthMm, sizeMm, measure) {
    var lines = [];
    var current = [];
    splitRunsIntoWords(runs).forEach(function (word) {
        var separator = current.length > 0 ? [{ text: " ", bold: word[0].bold }] : [];
        var candidate = current.concat(separator, word);
        if (current.length > 0 && measureRuns(candidate, sizeMm, measure) > maxWidthMm) {
            lines.push({ runs: current, widthMm: measureRuns(current, sizeMm, measure) });
            current = word.slice();
        }
        else {
            current = candidate;
        }
    });
    lines.push({ runs: current, widthMm: measureRuns(current, sizeMm, measure) });
    return lines;
}
exports.wrapRuns = wrapRuns;
function mergeRuns(runs) {
    return runs.reduce(function (merged, run) {
        var last = merged[merged.length - 1];
        if (last && last.bold === run.bold) {
            last.text += run.text;
        }
        else {
            merged.push({ text: run.text, bold: run.bold });
        }
        return merged;
    }, []);
}
function readBaselineMm(lineTopMm, sizeMm, lineHeight) {
    return lineTopMm + (lineHeight * sizeMm - (ASCENT_EM + DESCENT_EM) * sizeMm) / 2 + ASCENT_EM * sizeMm;
}
var LayoutBuilder = /** @class */ (function () {
    function LayoutBuilder(measure) {
        this.measure = measure;
        this.texts = [];
        this.rules = [];
        this.bullets = [];
    }
    LayoutBuilder.prototype.horizontalRule = function (xMm, yMm, widthMm, thicknessMm) {
        this.rules.push({ xMm: xMm, yMm: yMm, widthMm: widthMm, heightMm: thicknessMm });
        return yMm + thicknessMm;
    };
    LayoutBuilder.prototype.verticalRule = function (xMm, yMm, heightMm, thicknessMm) {
        this.rules.push({ xMm: xMm, yMm: yMm, widthMm: thicknessMm, heightMm: heightMm });
    };
    LayoutBuilder.prototype.paragraph = function (parameters) {
        var _this = this;
        var lines = wrapRuns(parameters.runs, parameters.widthMm, parameters.sizeMm, this.measure);
        var lineTopMm = parameters.topMm;
        lines.forEach(function (line) {
            var baselineMm = readBaselineMm(lineTopMm, parameters.sizeMm, parameters.lineHeight);
            var cursorMm = parameters.align === "center"
                ? parameters.xMm + (parameters.widthMm - line.widthMm) / 2
                : parameters.xMm;
            mergeRuns(line.runs).forEach(function (run) {
                _this.placeRun(run, cursorMm, baselineMm, parameters.sizeMm);
                cursorMm += _this.measure(run.text, parameters.sizeMm, run.bold);
            });
            lineTopMm += parameters.lineHeight * parameters.sizeMm;
        });
        return lineTopMm;
    };
    LayoutBuilder.prototype.placeRun = function (run, xMm, baselineMm, sizeMm) {
        var _this = this;
        var pieces = run.text.split(BULLET);
        var cursorMm = xMm;
        pieces.forEach(function (piece, index) {
            if (piece !== "") {
                _this.texts.push({ text: piece, xMm: cursorMm, baselineMm: baselineMm, sizeMm: sizeMm, bold: run.bold, align: "left" });
                cursorMm += _this.measure(piece, sizeMm, run.bold);
            }
            if (index < pieces.length - 1) {
                var bulletWidthMm = _this.measure(BULLET, sizeMm, run.bold);
                _this.bullets.push({
                    centerXMm: cursorMm + bulletWidthMm / 2,
                    centerYMm: baselineMm - 0.35 * sizeMm,
                    radiusMm: BULLET_RADIUS_EM * sizeMm
                });
                cursorMm += bulletWidthMm;
            }
        });
    };
    return LayoutBuilder;
}());
function readLabelFit(row, availableMm, sizeMm, measure) {
    var fullText = row.label + " (" + row.unit + ")";
    if (measure(fullText, sizeMm, false) <= availableMm || !row.shortLabel) {
        return fullText;
    }
    return row.shortLabel + " (" + row.unit + ")";
}
function layoutTabular(input, builder) {
    var sizes = FONT_SIZES_PT[input.size];
    var toMm = function (points) { return points * MILLIMETERS_PER_POINT * input.fontScale; };
    var bodyMm = toMm(sizes.body);
    var titleMm = toMm(sizes.title);
    var portionsMm = toMm(sizes.portions);
    var headingMm = toMm(sizes.heading);
    var footnoteMm = toMm(sizes.footnote);
    var content = input.content;
    var innerXMm = input.xMm + exports.THICK_RULE_MM;
    var innerWidthMm = input.widthMm - 2 * exports.THICK_RULE_MM;
    var yMm = builder.horizontalRule(input.xMm, input.yMm, input.widthMm, exports.THICK_RULE_MM);
    var titlePaddingXMm = CELL_PADDING_X_EM * titleMm;
    yMm = builder.paragraph({
        runs: [{ text: content.title.toUpperCase(), bold: true }],
        xMm: innerXMm + titlePaddingXMm,
        topMm: yMm + TITLE_PADDING_Y_EM * titleMm,
        widthMm: innerWidthMm - 2 * titlePaddingXMm,
        sizeMm: titleMm,
        lineHeight: TITLE_LINE_HEIGHT,
        align: "center"
    }) + TITLE_PADDING_Y_EM * titleMm;
    yMm = builder.horizontalRule(innerXMm, yMm, innerWidthMm, exports.THIN_RULE_MM);
    var portionsPaddingXMm = CELL_PADDING_X_EM * portionsMm;
    yMm += PORTIONS_PADDING_Y_EM * portionsMm;
    ["Por\u00E7\u00F5es por embalagem: " + content.portionsPerPackage, "Por\u00E7\u00E3o: " + content.portion].forEach(function (line, index) {
        if (index > 0) {
            yMm = builder.horizontalRule(innerXMm + portionsPaddingXMm, yMm, innerWidthMm - 2 * portionsPaddingXMm, exports.THIN_RULE_MM);
        }
        yMm = builder.paragraph({
            runs: [{ text: line, bold: false }],
            xMm: innerXMm + portionsPaddingXMm,
            topMm: yMm,
            widthMm: innerWidthMm - 2 * portionsPaddingXMm,
            sizeMm: portionsMm,
            lineHeight: PORTIONS_LINE_HEIGHT,
            align: "left"
        });
    });
    yMm += PORTIONS_PADDING_Y_EM * portionsMm;
    yMm = builder.horizontalRule(innerXMm, yMm, innerWidthMm, exports.THICK_RULE_MM);
    var fractions = content.showColunaPor100 ? COLUMN_FRACTIONS_WITH_100 : COLUMN_FRACTIONS_WITHOUT_100;
    var columnLeftsMm = [];
    fractions.reduce(function (leftMm, fraction) {
        columnLeftsMm.push(leftMm);
        return leftMm + fraction * innerWidthMm;
    }, innerXMm);
    var columnWidthsMm = fractions.map(function (fraction) { return fraction * innerWidthMm; });
    var headers = (content.showColunaPor100 ? [content.per100Label] : [])
        .concat([content.portionColumnLabel, content.vdLabel]);
    var tableTopMm = yMm;
    var headingRowHeightMm = 2 * CELL_PADDING_Y_EM * headingMm + CELL_LINE_HEIGHT * headingMm;
    headers.forEach(function (header, index) {
        var column = index + 1;
        var paddingXMm = CELL_PADDING_X_EM * headingMm;
        builder.paragraph({
            runs: [{ text: header, bold: true }],
            xMm: columnLeftsMm[column] + paddingXMm,
            topMm: yMm + CELL_PADDING_Y_EM * headingMm,
            widthMm: Math.max(columnWidthsMm[column] - 2 * paddingXMm, builder.measure(header, headingMm, true)),
            sizeMm: headingMm,
            lineHeight: CELL_LINE_HEIGHT,
            align: "center"
        });
    });
    yMm += headingRowHeightMm;
    yMm = builder.horizontalRule(innerXMm, yMm, innerWidthMm, exports.THICK_RULE_MM);
    content.rows.forEach(function (row, rowIndex) {
        var paddingXMm = CELL_PADDING_X_EM * bodyMm;
        var labelXMm = columnLeftsMm[0] + paddingXMm + row.level * INDENT_EM * bodyMm;
        var labelWidthMm = columnLeftsMm[0] + columnWidthsMm[0] - paddingXMm - labelXMm;
        var rowTopMm = yMm;
        var labelBottomMm = builder.paragraph({
            runs: [{ text: readLabelFit(row, labelWidthMm, bodyMm, builder.measure), bold: false }],
            xMm: labelXMm,
            topMm: rowTopMm + CELL_PADDING_Y_EM * bodyMm,
            widthMm: labelWidthMm,
            sizeMm: bodyMm,
            lineHeight: CELL_LINE_HEIGHT,
            align: "left"
        });
        var values = (content.showColunaPor100 ? [row.per100] : []).concat([row.perPortion, row.vd === null ? "" : row.vd]);
        values.forEach(function (value, index) {
            var column = index + 1;
            builder.paragraph({
                runs: [{ text: value, bold: false }],
                xMm: columnLeftsMm[column] + paddingXMm,
                topMm: rowTopMm + CELL_PADDING_Y_EM * bodyMm,
                widthMm: columnWidthsMm[column] - 2 * paddingXMm,
                sizeMm: bodyMm,
                lineHeight: CELL_LINE_HEIGHT,
                align: "center"
            });
        });
        yMm = labelBottomMm + CELL_PADDING_Y_EM * bodyMm;
        if (rowIndex < content.rows.length - 1) {
            yMm = builder.horizontalRule(innerXMm, yMm, innerWidthMm, exports.THIN_RULE_MM);
        }
    });
    columnLeftsMm.slice(1).forEach(function (leftMm, index) {
        builder.verticalRule(leftMm, tableTopMm, yMm - tableTopMm, index === 0 ? exports.THICK_RULE_MM : exports.THIN_RULE_MM);
    });
    if (content.notSignificantNote !== undefined) {
        yMm = builder.horizontalRule(innerXMm, yMm, innerWidthMm, exports.THIN_RULE_MM);
        var paddingXMm = CELL_PADDING_X_EM * bodyMm;
        yMm = builder.paragraph({
            runs: [{ text: content.notSignificantNote, bold: false }],
            xMm: innerXMm + paddingXMm,
            topMm: yMm + NOTE_PADDING_Y_EM * bodyMm,
            widthMm: innerWidthMm - 2 * paddingXMm,
            sizeMm: bodyMm,
            lineHeight: NOTE_LINE_HEIGHT,
            align: "left"
        }) + NOTE_PADDING_Y_EM * bodyMm;
    }
    if (content.footnotes.length > 0) {
        yMm = builder.horizontalRule(innerXMm, yMm, innerWidthMm, exports.THICK_RULE_MM);
        var paddingXMm_1 = CELL_PADDING_X_EM * footnoteMm;
        yMm += NOTE_PADDING_Y_EM * footnoteMm;
        content.footnotes.forEach(function (footnote) {
            yMm = builder.paragraph({
                runs: [{ text: footnote, bold: false }],
                xMm: innerXMm + paddingXMm_1,
                topMm: yMm,
                widthMm: innerWidthMm - 2 * paddingXMm_1,
                sizeMm: footnoteMm,
                lineHeight: NOTE_LINE_HEIGHT,
                align: "left"
            });
        });
        yMm += NOTE_PADDING_Y_EM * footnoteMm;
    }
    return yMm;
}
function buildLinearBodyRuns(content) {
    var runs = [
        { text: "Por " + content.per100Label + " (", bold: false },
        { text: content.portionColumnLabel, bold: true },
        { text: ", %VD*): ", bold: false },
    ];
    var currentParent = null;
    var isFirstChildOfCurrentParent = false;
    content.rows.forEach(function (row, index) {
        if (row.level === 0) {
            if (index > 0) {
                runs.push({ text: " " + BULLET + " ", bold: false });
            }
            currentParent = row;
            isFirstChildOfCurrentParent = true;
        }
        else if (currentParent) {
            if (isFirstChildOfCurrentParent) {
                runs.push({ text: ", " + (currentParent.childrenConnector || "dos quais") + ": ", bold: false });
                isFirstChildOfCurrentParent = false;
            }
            else {
                runs.push({ text: ", ", bold: false });
            }
        }
        runs.push({ text: row.label + " " + row.per100 + " " + row.unit + " (", bold: false });
        runs.push({ text: row.perPortion + " " + row.unit, bold: true });
        if (row.vd !== null) {
            runs.push({ text: ", ", bold: false });
            runs.push({ text: row.vd + "%", bold: true });
        }
        runs.push({ text: ")", bold: false });
    });
    runs.push({ text: ".", bold: false });
    return runs;
}
exports.buildLinearBodyRuns = buildLinearBodyRuns;
function layoutLinear(input, builder) {
    var sizes = FONT_SIZES_PT[input.size];
    var toMm = function (points) { return points * MILLIMETERS_PER_POINT * input.fontScale; };
    var bodyMm = toMm(sizes.body);
    var titleMm = toMm(sizes.title);
    var portionsMm = toMm(sizes.portions);
    var footnoteMm = toMm(sizes.footnote);
    var content = input.content;
    var innerXMm = input.xMm + exports.THICK_RULE_MM;
    var innerWidthMm = input.widthMm - 2 * exports.THICK_RULE_MM;
    var yMm = builder.horizontalRule(input.xMm, input.yMm, input.widthMm, exports.THICK_RULE_MM);
    var block = function (runs, sizeMm, lineHeight) {
        var paddingXMm = LINEAR_PADDING_X_EM * sizeMm;
        return builder.paragraph({
            runs: runs,
            xMm: innerXMm + paddingXMm,
            topMm: yMm + LINEAR_PADDING_Y_EM * sizeMm,
            widthMm: innerWidthMm - 2 * paddingXMm,
            sizeMm: sizeMm,
            lineHeight: lineHeight,
            align: "left"
        }) + LINEAR_PADDING_Y_EM * sizeMm;
    };
    if (input.showTitle) {
        yMm = block([{ text: content.title.toUpperCase(), bold: true }], titleMm, LINEAR_TITLE_LINE_HEIGHT);
        yMm = builder.horizontalRule(innerXMm, yMm, innerWidthMm, exports.THIN_RULE_MM);
    }
    yMm = block([{
            text: "Por\u00E7\u00F5es por embalagem: " + content.portionsPerPackage + " " + BULLET + " Por\u00E7\u00E3o: " + content.portion,
            bold: false
        }], portionsMm, LINEAR_TITLE_LINE_HEIGHT);
    yMm = builder.horizontalRule(innerXMm, yMm, innerWidthMm, exports.THICK_RULE_MM);
    yMm = block(buildLinearBodyRuns(content), bodyMm, LINEAR_BODY_LINE_HEIGHT);
    if (content.notSignificantNote !== undefined) {
        yMm = builder.horizontalRule(innerXMm, yMm, innerWidthMm, exports.THIN_RULE_MM);
        yMm = block([{ text: content.notSignificantNote, bold: false }], bodyMm, LINEAR_BODY_LINE_HEIGHT);
    }
    if (content.footnotes.length > 0) {
        yMm = builder.horizontalRule(innerXMm, yMm, innerWidthMm, exports.THIN_RULE_MM);
        var paddingXMm_2 = LINEAR_PADDING_X_EM * footnoteMm;
        yMm += LINEAR_PADDING_Y_EM * footnoteMm;
        content.footnotes.forEach(function (footnote) {
            yMm = builder.paragraph({
                runs: [{ text: footnote, bold: false }],
                xMm: innerXMm + paddingXMm_2,
                topMm: yMm,
                widthMm: innerWidthMm - 2 * paddingXMm_2,
                sizeMm: footnoteMm,
                lineHeight: NOTE_LINE_HEIGHT,
                align: "left"
            });
        });
        yMm += LINEAR_PADDING_Y_EM * footnoteMm;
    }
    return yMm;
}
function layoutNutritionTable(input) {
    var builder = new LayoutBuilder(input.measure);
    var contentBottomMm = input.kind === "linear" ? layoutLinear(input, builder) : layoutTabular(input, builder);
    builder.horizontalRule(input.xMm, contentBottomMm, input.widthMm, exports.THICK_RULE_MM);
    var bottomMm = contentBottomMm + exports.THICK_RULE_MM;
    builder.verticalRule(input.xMm, input.yMm, bottomMm - input.yMm, exports.THICK_RULE_MM);
    builder.verticalRule(input.xMm + input.widthMm - exports.THICK_RULE_MM, input.yMm, bottomMm - input.yMm, exports.THICK_RULE_MM);
    return {
        heightMm: bottomMm - input.yMm,
        texts: builder.texts,
        rules: builder.rules,
        bullets: builder.bullets
    };
}
exports.layoutNutritionTable = layoutNutritionTable;
//# sourceMappingURL=tabela-nutricional-layout.js.map