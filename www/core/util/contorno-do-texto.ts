const DEFAULT_FORCA_CONTORNO_PX = 0.6;

const resolveForcaContorno = (forcaContorno?: number): number =>
    typeof forcaContorno === "number" && forcaContorno > 0 ? forcaContorno : DEFAULT_FORCA_CONTORNO_PX;

const applyForcaContorno = (ctx: CanvasRenderingContext2D, forcaContorno?: number) => {
    ctx.lineWidth = resolveForcaContorno(forcaContorno);
};

const strokeTextWithContorno = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth?: number) => {
    if (maxWidth === undefined) {
        ctx.strokeText(text, x, y);
    } else {
        ctx.strokeText(text, x, y, maxWidth);
    }
};

const readStrokeWidthOfContorno = (ctx: CanvasRenderingContext2D): number => ctx.lineWidth;

export {DEFAULT_FORCA_CONTORNO_PX, applyForcaContorno, resolveForcaContorno, strokeTextWithContorno, readStrokeWidthOfContorno};
