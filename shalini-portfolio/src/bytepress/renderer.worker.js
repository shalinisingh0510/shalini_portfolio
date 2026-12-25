import { mountScene } from "./scene";
let model;
self.onmessage = ({ data }) => {
  const [method, ...args] = data;
  if (method === "init") {
    const [output, kind, initial, ratio, paused, w, h] = args;
    try {
      if (typeof requestAnimationFrame !== "function")
        throw Error("No worker frames");
      // Keep shader compilation and unfinished GL frames off the page compositor.
      const surface = output.getContext("bitmaprenderer");
      if (!surface) throw Error("No bitmap renderer");
      const canvas = new OffscreenCanvas(1, 1);
      let ready = false;
      model = mountScene(
        canvas,
        kind,
        initial,
        ratio,
        () => self.postMessage("tap"),
        () => {
          if (output.width !== canvas.width) output.width = canvas.width;
          if (output.height !== canvas.height) output.height = canvas.height;
          surface.transferFromImageBitmap(canvas.transferToImageBitmap());
          if (!ready) self.postMessage("live");
          ready = true;
        },
      );
      canvas.addEventListener("webglcontextlost", () =>
        self.postMessage("still"),
      );
      canvas.addEventListener("webglcontextrestored", () =>
        self.postMessage("live"),
      );
      model.pause(paused);
      model.resize(w, h);
    } catch {
      self.postMessage("fallback");
    }
  } else model?.[method](...args);
};
