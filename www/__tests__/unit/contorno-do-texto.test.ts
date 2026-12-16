import {applyForcaContorno, readStrokeWidthOfContorno} from "../../core/util/contorno-do-texto";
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
    it("sem forcaContorno o texto sai com o contorno padrao de 0,6, e nao com o 1 px que o canvas usaria", () => {
        const {ctx, strokeCalls} = buildFakeContext();

        text.drawText(ctx, undefined as any, DPI, buildTextModel({}), {});

        expect(strokeCalls).toEqual([{lineWidth: 0.6, text: "Data da embalagem"}]);
    });

    it("com forcaContorno 1, que e o Contornado, o contorno sai com 1", () => {
        const {ctx, strokeCalls} = buildFakeContext();

        text.drawText(ctx, undefined as any, DPI, buildTextModel({forcaContorno: 1}), {});

        expect(strokeCalls).toEqual([{lineWidth: 1, text: "Data da embalagem"}]);
    });

    it("forcaContorno zero vale como o padrao, mesmo depois de um item com contorno mais grosso", () => {
        const {ctx} = buildFakeContext();

        applyForcaContorno(ctx, 1.5);
        applyForcaContorno(ctx, 0);

        expect(ctx.lineWidth).toBe(0.6);
    });

    it("o texto do fabric recebe a mesma espessura do contorno", () => {
        const {ctx} = buildFakeContext();

        applyForcaContorno(ctx, undefined);
        expect(readStrokeWidthOfContorno(ctx)).toBe(0.6);

        applyForcaContorno(ctx, 1);
        expect(readStrokeWidthOfContorno(ctx)).toBe(1);
    });
});
