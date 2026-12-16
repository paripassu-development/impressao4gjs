import {applyForcaContorno, readStrokeWidthOfContorno, strokeTextIfContorno} from "../../core/util/contorno-do-texto";
import {text} from "../../label/text";

const DPI = 203;
const DEFAULT_CANVAS_LINE_WIDTH = 1;

interface StrokeCall {
    lineWidth: number;
    text: string;
}

function buildFakeContext() {
    const strokeCalls: StrokeCall[] = [];
    let lineWidth = DEFAULT_CANVAS_LINE_WIDTH;
    const ctx: any = {
        save: (): void => undefined,
        restore: (): void => undefined,
        rotate: (): void => undefined,
        fillText: (): void => undefined,
        measureText: (value: string): { width: number } => ({width: value.length}),
        strokeText: (value: string): void => {
            strokeCalls.push({lineWidth, text: value});
        },
        get lineWidth() {
            return lineWidth;
        },
        set lineWidth(value: number) {
            if (value > 0) {
                lineWidth = value;
            }
        },
    };
    return {ctx: ctx as CanvasRenderingContext2D, strokeCalls};
}

function buildTextModel(fonte: { forcaContorno?: number }) {
    return {
        tipo: "texto",
        fn: "",
        valor: "Data da embalagem",
        posicao: {xMm: 2, yMm: 33},
        dimensoes: {larguraMaximaMm: 44},
        fonte: {nome: "consolas", alturaMm: 2, negrito: false, ...fonte},
    } as any;
}

describe("contorno do texto", () => {
    it("sem forcaContorno o texto sai sem contorno nenhum, em vez do 1 px que o canvas usaria", () => {
        const {ctx, strokeCalls} = buildFakeContext();

        text.drawText(ctx, undefined as any, DPI, buildTextModel({}), {});

        expect(strokeCalls).toEqual([]);
    });

    it("com forcaContorno 0,6 o contorno sai com 0,6", () => {
        const {ctx, strokeCalls} = buildFakeContext();

        text.drawText(ctx, undefined as any, DPI, buildTextModel({forcaContorno: 0.6}), {});

        expect(strokeCalls).toEqual([{lineWidth: 0.6, text: "Data da embalagem"}]);
    });

    it("forcaContorno zero vale como desligado, mesmo depois de um item com contorno", () => {
        const {ctx, strokeCalls} = buildFakeContext();

        applyForcaContorno(ctx, 0.8);
        strokeTextIfContorno(ctx, "com contorno", 0, 0);
        applyForcaContorno(ctx, 0);
        strokeTextIfContorno(ctx, "sem contorno", 0, 0);

        expect(strokeCalls.map((call) => call.text)).toEqual(["com contorno"]);
    });

    it("o texto do fabric recebe espessura zero quando o contorno esta desligado", () => {
        const {ctx} = buildFakeContext();

        applyForcaContorno(ctx, undefined);
        expect(readStrokeWidthOfContorno(ctx)).toBe(0);

        applyForcaContorno(ctx, 0.6);
        expect(readStrokeWidthOfContorno(ctx)).toBe(0.6);
    });
});
