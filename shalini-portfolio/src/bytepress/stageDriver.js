// DOM input stays on the main thread. Only send plain dimensions and events.
export function connect(host, kind, initial, paused, status) {
  let canvas,
    worker,
    model,
    disposed = false,
    visible = false,
    selection = initial;
  const ratio = Math.min(
    matchMedia("(pointer:coarse)").matches ? 1.35 : 1.65,
    devicePixelRatio,
  );
  const send = (method, ...args) => {
    if (worker) worker.postMessage([method, ...args]);
    else model?.[method](...args);
  };
  const sync = () => send("visibility", visible && !document.hidden);
  const resize = () => send("resize", host.clientWidth, host.clientHeight);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  const size = new ResizeObserver(resize);
  const tap = () => host.dispatchEvent(new Event("modeltap"));
  function prepare() {
    const el = document.createElement("canvas");
    for (const type of [
      "pointerdown",
      "pointermove",
      "pointerup",
      "pointercancel",
      "pointerleave",
      "dblclick",
    ]) {
      el.addEventListener(type, (e) => {
        if (type === "pointerdown") el.setPointerCapture(e.pointerId);
        const { left, top, width, height } = el.getBoundingClientRect();
        send("input", {
          type,
          clientX: e.clientX,
          clientY: e.clientY,
          x: (e.clientX - left) / width,
          y: (e.clientY - top) / height,
        });
      });
    }
    return el;
  }
  function ready() {
    if (!canvas.isConnected) host.append(canvas);
    sync();
    status("live");
  }
  async function fallback() {
    if (disposed || model) return;
    if (worker) {
      worker.onmessage = null;
      worker.onerror = null;
      worker.terminate();
      worker = null;
    }
    canvas?.remove();
    canvas = prepare();
    try {
      const { mountScene } = await import("./scene");
      if (disposed) return;
      model = mountScene(canvas, kind, selection, ratio, tap);
      canvas.addEventListener("webglcontextlost", () => status("still"));
      canvas.addEventListener("webglcontextrestored", ready);
      model.pause(paused);
      resize();
      ready();
    } catch {
      status("still");
    }
  }
  canvas = prepare();
  try {
    const offscreen = canvas.transferControlToOffscreen();
    worker = new Worker(new URL("./renderer.worker.js", import.meta.url), {
      type: "module",
    });
    worker.onmessage = ({ data }) => {
      if (disposed) return;
      if (data === "fallback") fallback();
      else if (data === "tap") tap();
      else if (data === "live") ready();
      else status("still");
    };
    worker.onerror = (e) => {
      e.preventDefault();
      fallback();
    };
    worker.postMessage(
      [
        "init",
        offscreen,
        kind,
        selection,
        ratio,
        paused,
        host.clientWidth,
        host.clientHeight,
      ],
      [offscreen],
    );
  } catch {
    fallback();
  }
  observer.observe(host);
  size.observe(host);
  document.addEventListener("visibilitychange", sync);
  return {
    trigger(id) {
      send("trigger", id);
    },
    pause(value) {
      paused = value;
      send("pause", value);
    },
    select(value) {
      selection = value;
      send("select", value);
    },
    dispose() {
      disposed = true;
      observer.disconnect();
      size.disconnect();
      document.removeEventListener("visibilitychange", sync);
      worker?.terminate();
      model?.dispose();
      canvas.remove();
    },
  };
}
