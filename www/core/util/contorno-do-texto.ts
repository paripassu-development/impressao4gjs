const contornoActiveByContext = new WeakMap<CanvasRenderingContext2D, boolean>();

const applyForcaContorno = (ctx: CanvasRenderingContext2D, forcaContorno?: number) => {
    const active = typeof forcaContorno === "number" && forcaContorno > 0;
    contornoActiveByContext.set(ctx, active);
    if (active) {
        ctx.lineWidth = forcaContorno as number;
    }
};

const isContornoActive = (ctx: CanvasRenderingContext2D): boolean => contornoActiveByContext.get(ctx) === true;

const strokeTextIfContorno = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth?: number) => {
    if (!isContornoActive(ctx)) {
        return;
    }
    if (maxWidth === undefined) {
        ctx.strokeText(text, x, y);
    } else {
        ctx.strokeText(text, x, y, maxWidth);
    }
};

const readStrokeWidthOfContorno = (ctx: CanvasRenderingContext2D): number => isContornoActive(ctx) ? ctx.lineWidth : 0;

export {applyForcaContorno, isContornoActive, strokeTextIfContorno, readStrokeWidthOfContorno};
