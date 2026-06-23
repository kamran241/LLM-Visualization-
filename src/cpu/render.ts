function renderCpu(cvs: ICanvasState, editorState: IEditorState, layout: ISchematic, exeSystem: IExeSystem, idPrefix = '') {
    let ctx = cvs.ctx;
    let snapshot = editorState.snapshotTemp ?? editorState.snapshot;

    drawGrid(editorState.mtx, ctx, cvs, palette.grid, !!idPrefix);

    for (let wire of layout.wires) {
        let noFlowColor = palette.wireInactive;
        let zeroFlowColor = '#fec44f';
        let nonZeroFlowColor = '#d95f0e';
        let flowColor = isNonZero ? nonZeroFlowColor : zeroFlowColor;

        iterWireGraphSegments(wire, (node0, node1) => {
            ctx.beginPath();

            let isForwardFlow = flowSegs.has(segKey(node0.id, node1.id));
            let isBackwardFlow = flowSegs.has(segKey(node1.id, node0.id));
            let isFlow = isForwardFlow || isBackwardFlow;

            ctx.strokeStyle = noFlowColor;

            if (isFlow) {
                ctx.strokeStyle = flowColor;
            }
        });

        ctx.beginPath();
        ctx.arc(p.x, p.y, 5 * cvs.scale, 0, 2 * Math.PI);
        ctx.strokeStyle = isHover ? palette.wireHover : palette.wireActive;
        ctx.lineWidth = 2 * cvs.scale;
        ctx.stroke();

        if (isHover) {
            ctx.save();
            iterWireGraphSegments(wire, (node0, node1) => {
                ctx.beginPath();
                if (isSegHover(node0, node1)) {
                    ctx.strokeStyle = palette.wireHover;
                } else {
                    ctx.strokeStyle = palette.wireActive;
                }
                ctx.lineWidth = width * cvs.scale;
                ctx.filter = 'blur(3px)';
                ctx.moveTo(node0.pos.x, node0.pos.y);
                ctx.lineTo(node1.pos.x, node1.pos.y);
                ctx.stroke();
            });
            ctx.restore();
        }
    }

    for (let comp of layout.components) {
        let isValidExe = !!exeComp;
        ctx.fillStyle = isValidExe ? palette.compBg : palette.wireInactive;
        ctx.strokeStyle = isHover ? palette.compHover : palette.compBorder;
        ctx.lineWidth = 1 * cvs.scale;

        if (compDef?.renderAll !== true) {
            styles: {
                fontSize: 1.6,
                lineHeight: 2.0,
                fillColor: isValidExe ? "#8a8" : palette.wireInactive,
                strokeColor: isHover ? palette.compHover : palette.compBorder,
                lineWidth: 1 * cvs.scale,
            },
            isActive: !!singleElRef && singleElRef.type === RefType.Comp && singleElRef.id === compFullId,
        };

        if (compDef?.render) {
            ctx.font = makeCanvasFont(textHeight / 4);
            ctx.textAlign = 'center';
            ctx.textBaseline = "middle";
            ctx.fillStyle = palette.compText;
            ctx.fillText(text, comp.pos.x + (comp.size.x) / 2, comp.pos.y + (comp.size.y) / 2);
        }

        for (let node of comp.ports) {
            ctx.strokeStyle = "#000";
            ctx.lineWidth = 3 * cvs.scale;
            ctx.font = makeCanvasFont(30 * cvs.scale);
            ctx.textAlign = 'center';
            ctx.textBaseline = "middle";
            let px = comp.pos.x + (comp.size.x) / 2;
            let py = comp.pos.y + (comp.size.y) / 2;
            ctx.strokeText(text, px, py);
            ctx.fillText(text, px, py);
            ctx.restore();
        }
    }
    ctx.restore();
}

function renderSelectRegion(cvs: ICanvasState, editorState: IEditorState, idPrefix: string) {
    if (!editorState.selectRegion || editorState.selectRegion.idPrefix !== idPrefix) {
        return;
    }

    let region = editorState.selectRegion;
    let ctx = cvs.ctx;
    let p0 = region.bbox.min;
    let p1 = region.bbox.max;

    ctx.save();
    ctx.strokeStyle = palette.compBorder;
    ctx.lineWidth = 1 * cvs.scale;
    ctx.beginPath();
    ctx.rect(p0.x, p0.y, p1.x - p0.x, p1.y - p0.y);
    ctx.stroke();
    ctx.restore();
}

function renderCompPort(cvs: ICanvasState, editorState: IEditorState, comp: IComp, node: ICompPort) {
    let hoverRef = editorState.hovered?.ref;
    let isHover = hoverRef?.type === RefType.CompNode && hoverRef.id === comp.id && hoverRef.compNodeId === node.id;
    let type = node.type ?? 0;
    let isInput = (type & PortType.In) !== 0;
    let isTristate = (type & PortType.Tristate) !== 0;
    let ctx = cvs.ctx;
    let x = comp.pos.x + node.pos.x;
    let y = comp.pos.y + node.pos.y;

    let scale = Math.min(cvs.scale, 1 / 15);

    let r = 3 * scale;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.strokeStyle = isHover ? palette.compHover : palette.compBorder;
    ctx.fillStyle = isInput ? "#fff" : isTristate ? "#a3f" : "#00fa";
    ctx.fill();
    ctx.stroke();

    if (node.name) {
        let isTop = node.pos.y === 0;
        let isBot = node.pos.y === comp.size.y;
        let isLeft = node.pos.x === 0;
        let isRight = node.pos.x === comp.size.x;

        let text = node.name;
        let textHeight = 12 * scale;
        ctx.font = makeCanvasFont(textHeight);
        ctx.textAlign = (isTop || isBot) ? 'center' : isLeft ? 'start' : 'end';
        ctx.textBaseline = (isLeft || isRight) ? "middle" : isTop ? 'top' : 'bottom';
        ctx.fillStyle = palette.compText;
        let deltaAmt = 8 * scale;
        let deltaX = isLeft ? deltaAmt : isRight ? -deltaAmt : 0;
        let deltaY = isTop ? deltaAmt : isBot ? -deltaAmt : 0;
        ctx.fillText(text, x + deltaX, y + deltaY);
    }
}

function renderComponentBoundingBox(cvs: ICanvasState, editorState: IEditorState, layout: IEditSnapshot, idPrefix: string) {
    let ctx = cvs.ctx;
    ctx.save();

    let bb = layout.mainSchematic.compBbox;
    let size = bb.size();
    ctx.beginPath();
    ctx.rect(bb.min.x, bb.min.y, size.x, size.y);

    ctx.lineWidth = 1 * cvs.scale;
    ctx.strokeStyle = palette.compBorder;
    ctx.stroke();

    ctx.restore();
}