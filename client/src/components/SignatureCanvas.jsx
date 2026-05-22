import React from "react";
import { useRef, useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Eraser, Check } from "lucide-react";
function SignatureCanvas({ label, existingDataUrl, onSave, disabled }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasStrokes, setHasStrokes] = useState(false);
  const [showExisting, setShowExisting] = useState(!!existingDataUrl);
  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, []);
  useEffect(() => {
    initCanvas();
  }, [initCanvas]);
  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if ("touches" in e) {
      const touch = e.touches[0];
      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY
      };
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };
  const startDraw = (e) => {
    if (disabled) return;
    e.preventDefault();
    setIsDrawing(true);
    setShowExisting(false);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };
  const draw = (e) => {
    if (!isDrawing || disabled) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasStrokes(true);
  };
  const endDraw = () => {
    setIsDrawing(false);
  };
  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStrokes(false);
    setShowExisting(false);
    onSave(null);
  };
  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!hasStrokes) return;
    const dataUrl = canvas.toDataURL("image/png");
    onSave(dataUrl);
  };
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement("p", { className: "text-sm font-medium" }, label), /* @__PURE__ */ React.createElement("div", { className: "relative border rounded-lg overflow-hidden bg-white" }, showExisting && existingDataUrl ? /* @__PURE__ */ React.createElement("div", { className: "relative" }, /* @__PURE__ */ React.createElement(
    "img",
    {
      src: existingDataUrl,
      alt: `${label} signature`,
      className: "w-full h-28 object-contain p-2"
    }
  ), !disabled && /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setShowExisting(false),
      className: "absolute top-1 right-1 text-xs text-muted-foreground underline hover:text-foreground"
    },
    "Re-sign"
  )) : /* @__PURE__ */ React.createElement(
    "canvas",
    {
      ref: canvasRef,
      width: 400,
      height: 112,
      className: "w-full h-28 cursor-crosshair touch-none",
      style: { display: "block" },
      onMouseDown: startDraw,
      onMouseMove: draw,
      onMouseUp: endDraw,
      onMouseLeave: endDraw,
      onTouchStart: startDraw,
      onTouchMove: draw,
      onTouchEnd: endDraw
    }
  ), !showExisting && !disabled && /* @__PURE__ */ React.createElement("div", { className: "absolute bottom-1 left-1 text-[10px] text-muted-foreground pointer-events-none select-none" }, "Sign above")), !disabled && !showExisting && /* @__PURE__ */ React.createElement("div", { className: "flex gap-2" }, /* @__PURE__ */ React.createElement(Button, { type: "button", variant: "outline", size: "sm", onClick: handleClear }, /* @__PURE__ */ React.createElement(Eraser, { className: "w-3 h-3 mr-1" }), "Clear"), /* @__PURE__ */ React.createElement(
    Button,
    {
      type: "button",
      size: "sm",
      onClick: handleSave,
      disabled: !hasStrokes
    },
    /* @__PURE__ */ React.createElement(Check, { className: "w-3 h-3 mr-1" }),
    "Save Signature"
  )), showExisting && existingDataUrl && !disabled && /* @__PURE__ */ React.createElement("p", { className: "text-xs text-muted-foreground" }, 'Signature saved. Click "Re-sign" to replace.'));
}
export {
  SignatureCanvas as default
};
