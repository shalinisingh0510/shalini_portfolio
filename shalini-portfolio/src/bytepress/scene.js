import * as T from "three";
export function mountScene(canvas, kind, initial, ratio, onTap, present) {
  let selection = initial;
  const { PI, sin, cos, abs, pow } = Math,
    TAU = PI * 2;
  const V = (...a) => new T.Vector3(...a);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(37, 1, 0.1, 55);
  camera.position.z = 10;
  const rig = new T.Group();
  scene.add(rig);
  let renderer,
    animate,
    tap,
    hit = [],
    pointer = { x: 0, y: 0 },
    yaw = 0,
    drag = 0,
    impulse = 0;

  function add(parent, o, x = 0, y = 0, z = 0) {
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }
  const group = (g, ...a) => add(g, new T.Group(), ...a);
  const mat = (c, m = 0.08, r = 0.46) =>
    new T.MeshStandardMaterial({ color: c, metalness: m, roughness: r });
  const flat = (c) => new T.MeshBasicMaterial({ color: c });
  const mesh = (g, geo, c, ...a) =>
    add(g, new T.Mesh(geo, c.isMaterial ? c : mat(c)), ...a);
  function box(g, w, h, d, r, c, ...a) {
    let b = new T.BoxGeometry(w, h, d, r ? 8 : 1, r ? 8 : 1, r ? 8 : 1);
    if (r) {
      const p = b.attributes.position,
        n = b.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        let s = V().fromBufferAttribute(p, i),
          center = V(
            Math.sign(s.x) * (w / 2 - r),
            Math.sign(s.y) * (h / 2 - r),
            Math.sign(s.z) * (d / 2 - r),
          );
        let normal = V((s.x * 2) / w, (s.y * 2) / h, (s.z * 2) / d).normalize();
        if (abs(s.x) < 0.0001) center.x = 0;
        if (abs(s.y) < 0.0001) center.y = 0;
        if (abs(s.z) < 0.0001) center.z = 0;
        // Preserve planar faces between beveled edges.
        for (let [key, size] of [
          ["x", w],
          ["y", h],
          ["z", d],
        ]) {
          const f = (s[key] / size) * 2;
          center[key] = T.MathUtils.clamp(f * 2, -1, 1) * (size / 2 - r);
          normal[key] = Math.sign(f) * Math.max(0, abs(f) - 0.5);
        }
        normal.normalize();
        center.addScaledVector(normal, r);
        p.setXYZ(i, ...center.toArray());
        n.setXYZ(i, ...normal.toArray());
      }
    }
    return mesh(g, b, c, ...a);
  }
  function sphere(g, w, h, d, c, ...a) {
    const o = mesh(g, new T.SphereGeometry(1, 40, 26), c, ...a);
    o.scale.set(w, h, d);
    return o;
  }
  function tube(g, pts, r, c) {
    return mesh(
      g,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(pts.map((p) => V(...p))),
        32,
        r,
        10,
      ),
      c,
    );
  }
  function cyl(g, a, b, h, c, x, y, z, n = 48) {
    return mesh(g, new T.CylinderGeometry(a, b, h, n), c, x, y, z);
  }
  function ring(g, r, d, c, ...a) {
    return mesh(g, new T.TorusGeometry(r, d, 10, 80), c, ...a);
  }
  function tex(draw, size = 256) {
    let el =
      typeof document === "undefined"
        ? new OffscreenCanvas(size, size)
        : document.createElement("canvas");
    el.width = el.height = size;
    draw(el.getContext("2d"), size);
    let t = new T.CanvasTexture(el);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }
  function stamp(g, text, w, color, x, y, z, sz = 96) {
    let map = tex((c) => {
      c.fillStyle = color;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = "bold " + sz + "px Arial";
      c.fillText(text, 128, 134);
    });
    return mesh(
      g,
      new T.PlaneGeometry(w, w),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
      x,
      y,
      z,
    );
  }
  function shade(g, w, h, x, y, z, strength = 0.4) {
    let map = tex((c) => {
      let fill = c.createRadialGradient(128, 128, 0, 128, 128, 128);
      fill.addColorStop(0, "#161223");
      fill.addColorStop(1, "#16122300");
      c.fillStyle = fill;
      c.fillRect(0, 0, 256, 256);
    });
    return mesh(
      g,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        map,
        transparent: true,
        opacity: strength,
        depthWrite: false,
      }),
      x,
      y,
      z,
    );
  }
  function lighting() {
    scene.add(new T.HemisphereLight(0xfffaff, 0xc3a697, 1.65));
    add(scene, new T.DirectionalLight(0xfff6df, 2.22), -4, 6, 5);
    add(scene, new T.DirectionalLight(0xd1e6ff, 2.5), 5, 2, -4);
    add(scene, new T.DirectionalLight(0xfff8ed, 0.5), 3, -2, 3);
  }
  function keys() {
    let board = group(rig),
      keys = [],
      body = mat(0xb7b0a3, 0.19),
      black = mat(0x242628),
      cream = mat(0xf5eedb),
      red = mat(0xf14c22);
    shade(rig, 6.5, 1.3, 0, -2.65, 0, 0.45);
    box(board, 4.34, 4.74, 0.65, 0.25, body, 0, 0, -0.18);
    box(board, 4.32, 4.72, 0.5, 0.24, cream, 0, 0, 0.05);
    box(board, 4.02, 3.24, 0.18, 0.14, black, 0, -0.48, 0.33);
    box(board, 2.9, 0.76, 0.18, 0.12, black, -0.52, 1.66, 0.32);
    const screen = stamp(
      board,
      "< SK />",
      2.88,
      "#b9ff90",
      -0.54,
      1.65,
      0.43,
      43,
    );
    for (let i = 0; i < 10; i++)
      box(
        board,
        0.042,
        0.36,
        0.02,
        0.007,
        body,
        -1.95 + i * 0.083,
        1.68,
        0.433,
      );
    screen.position.x = -0.21;
    let dial = group(board, 1.48, 1.66, 0.46);
    cyl(dial, 0.41, 0.41, 0.4, black, 0, 0, 0, 64).rotation.x = PI / 2;
    for (let i = 0; i < 40; i++) {
      let a = (i * TAU) / 40;
      box(
        dial,
        0.027,
        0.04,
        0.32,
        0,
        0x555752,
        0.41 * cos(a),
        0.41 * sin(a),
        0,
      );
    }
    box(dial, 0.042, 0.24, 0.02, 0, cream, 0, 0.23, 0.205);
    const letters = [
      "⌘",
      "{ }",
      "/",
      "↗",
      "<",
      "S",
      "K",
      ">",
      "✳",
      "01",
      "02",
      "↵",
    ];
    for (let i = 0; i < 12; i++) {
      const x = i % 4,
        y = Math.floor(i / 4),
        k = group(board, (x - 1.5) * 0.976, 0.54 - y * 1.02, 0.51);
      let color =
        i === 11 || i === 0 ? red : [4, 5, 6, 7].includes(i) ? cream : black;
      const body = box(k, 0.94, 0.963, 0.4, 0.115, color, 0, 0, 0);
      box(k, 0.804, 0.814, 0.142, 0.068, color, 0, 0.035, 0.172);
      stamp(
        k,
        letters[i],
        0.86,
        color === cream ? "#202227" : "#fff9e6",
        0,
        0.035,
        0.25,
        letters[i].length > 1 ? 80 : 114,
      );
      keys.push(k);
      hit.push(body);
      body.userData.index = i;
      hit.push(k.children[1]);
      k.children[1].userData.index = i;
    }
    return { board, keys, dial, screen };
  }
  function bot() {
    const body = group(rig),
      head = group(body, 0, 0.82, 0),
      arms = [],
      legs = [],
      eyes = [];
    const yellow = mat(0xffb617, 0.22, 0.23),
      white = mat(0xfff6d9, 0.15, 0.24),
      blue = mat(0x2045e9, 0.18, 0.21),
      ink = mat(0x131523, 0.4, 0.2),
      metal = mat(0x928f8a, 0.7, 0.2);

    box(head, 2.84, 2.1, 1.92, 0.61, yellow, 0, 0, 0);
    box(head, 2.53, 1.64, 0.98, 0.47, ink, 0, 0, 0.64);
    for (let s of [-1, 1]) {
      const eye = box(
        head,
        0.28,
        0.59,
        0.13,
        0.065,
        flat(0xb0fff7),
        s * 0.59,
        0.09,
        1.13,
      );
      eyes.push(eye);
      for (let i = 0; i < 3; i++)
        box(
          head,
          0.095,
          0.054,
          0.02,
          0.008,
          0xff6644,
          s * (0.69 + i * 0.13),
          -0.29,
          1.116,
        );
      const ear = cyl(head, 0.48, 0.48, 0.27, white, s * 1.435, 0, -0.02);
      ear.rotation.z = PI / 2;
      const cover = cyl(head, 0.32, 0.32, 0.29, blue, s * 1.45, 0, -0.02);
      cover.rotation.z = PI / 2;
    }
    tube(
      head,
      [
        [-0.18, -0.18, 1.145],
        [0, -0.28, 1.145],
        [0.18, -0.18, 1.145],
      ],
      0.028,
      flat(0xb0fff7),
    );
    tube(
      head,
      [
        [0, 0.9, 0],
        [0.09, 1.24, 0],
        [0.42, 1.57, 0],
      ],
      0.046,
      ink,
    );
    sphere(head, 0.21, 0.21, 0.21, 0xff4a2d, 0.42, 1.57, 0);
    box(body, 1.85, 1.48, 1.21, 0.42, white, 0, -0.79, 0);
    box(body, 1.19, 0.71, 0.17, 0.08, blue, 0, -0.85, 0.59);
    stamp(body, "</>", 1.22, "white", 0, -0.85, 0.685, 103);
    for (let s of [-1, 1]) {
      let arm = group(body, s * 0.95, -0.53, 0);
      arms.push(arm);
      sphere(arm, 0.35, 0.35, 0.35, ink, 0, 0, 0);
      cyl(arm, 0.245, 0.31, 0.67, metal, 0, -0.42, 0);
      sphere(arm, 0.37, 0.44, 0.4, yellow, 0, -0.91, 0);
      sphere(arm, 0.18, 0.26, 0.18, yellow, -s * 0.28, -0.79, 0.16);
      let leg = group(body, s * 0.52, -1.35, 0);
      legs.push(leg);
      cyl(leg, 0.25, 0.25, 0.58, ink, 0, -0.26, 0);
      box(leg, 0.82, 0.56, 1.15, 0.22, blue, 0, -0.66, 0.15);
      box(leg, 0.88, 0.15, 1.18, 0.07, white, 0, -0.91, 0.15);
    }
    return { body, head, arms, eyes, legs };
  }
  function bytepress() {
    const { board, keys: buttons, dial, screen } = keys();
    const { body, head, arms, eyes } = bot();
    board.scale.set(0.99, 0.78, 0.8);
    body.scale.setScalar(0.815);
    const labels = [
      "CMD",
      "CODE",
      "SLASH",
      "GO!",
      "LEFT",
      "S",
      "K",
      "RIGHT",
      "STAR",
      "01",
      "02",
      "ENTER",
      "HELLO",
    ];
    const screens = labels.map((key) => {
      let label = stamp(board, key, 2.44, "#b9ff90", -0.22, 1.65, 0.432, 54);
      label.visible = false;
      return label;
    });
    const sparks = [];
    for (let i = 0; i < 9; i++) {
      let spark = group(rig),
        tone = flat([0x294acc, 0xe7401b, 0xffb429][i % 3]);
      box(spark, 0.23, 0.056, 0.047, 0, tone);
      box(spark, 0.056, 0.23, 0.047, 0, tone);
      sparks.push(spark);
    }
    let selected = 12;
    tap = (i) => {
      selected = i ?? 12;
      impulse = 1;
    };
    animate = (t) => {
      const wave = sin(2 * t),
        pop = sin(impulse * PI),
        side = selected % 4 < 2 ? -1 : 1;
      rig.rotation.y = yaw;
      board.position.set(0, -1.09 + 0.07 * wave, 0.25);
      board.rotation.set(
        -0.77 + 0.055 * cos(t * 2) + pointer.y * 0.075,
        0.24 + 0.18 * sin(t) + pointer.x * 0.12,
        0.12 + 0.06 * cos(t),
      );
      dial.rotation.z = t * 2 + impulse;
      buttons.forEach((k, i) => {
        let a = ((t / TAU) * 12 - i + 12) % 12;
        k.position.z =
          0.51 -
          0.21 *
            Math.max(
              Math.min(1, impulse * 2) * (i === selected),
              a < 0.72 ? sin((a * PI) / 0.72) : 0,
            );
      });
      screen.visible = impulse < 0.05;
      screens.forEach(
        (o, i) => (o.visible = !screen.visible && selected === i),
      );
      body.position.set(
        0.18 + 0.12 * sin(t),
        1.24 + 0.093 * wave + pop * 0.23,
        -1.94,
      );
      body.rotation.set(
        -0.06,
        -0.21 + 0.2 * sin(t) + pointer.x * 0.18,
        0.06 * cos(t * 2) - pop * 0.1 * side,
      );
      head.rotation.set(
        0.06 + 0.12 * cos(3 * t) - pointer.y * 0.25 + pop * 0.28,
        0.2 * sin(t * 2) + pointer.x * 0.36 + side * pop * 0.32,
        0.11 * sin(t * 2) - 0.13 * pop * side,
      );
      eyes.forEach((e, j) => {
        e.scale.y = 1 - 0.93 * pow(Math.max(0, cos(3 * t)), 85);
        if (j === 1 && selected === 12) e.scale.y *= 1 - pop * 0.97;
      });
      arms[0].rotation.set(-0.72 - 0.28 * cos(t * 4), 0, -0.88 - pop * 0.6);
      arms[1].rotation.set(-0.29, 0, 2.18 + 0.43 * cos(t * 5) + 0.47 * pop);
      sparks.forEach((o, i) => {
        const a = (i * TAU) / 9 + 0.24 * t;
        o.position.set(
          0.18 + cos(a) * (1.18 + 1.02 * pop),
          1.33 + sin(a) * 1.4 * pop,
          -0.35,
        );
        o.rotation.z = t * 2 + i;
        o.scale.setScalar(pop);
      });
    };
  }
  const charcoal = 0x22242b,
    ivory = 0xf4efdc,
    orange = 0xf04924,
    gold = 0xffb41b,
    cobalt = 0x274bca,
    mint = 0x54af91;
  const palette = [gold, cobalt, orange, mint, charcoal];
  const num = (n) => String(n + 1).padStart(2, "0");
  const deck = () => group(rig);
  const idle = (o, t) =>
    o.rotation.set(
      0.16 + 0.12 * cos(2 * t) - pointer.y * 0.2,
      -0.25 + 0.26 * sin(t) + pointer.x * 0.35,
      0.05 * sin(2 * t),
    );
  function printout(o, x, y, z) {
    const paper = group(o, x, y, z);
    box(paper, 2.65, 3.17, 0.06, 0.02, ivory);
    stamp(paper, "SK", 0.75, "#191919", -0.77, 1.05, 0.04, 131);
    for (let i = 0; i < 8; i++)
      box(
        paper,
        i % 3 ? 1.86 : 1.15,
        0.071,
        0.02,
        0,
        i % 3 ? charcoal : orange,
        i % 3 ? 0 : -0.355,
        0.49 - i * 0.24,
        0.04,
      );
    return paper;
  }
  function cameraModel() {
    const o = deck();
    box(o, 4.6, 2.98, 1.62, 0.31, ivory);
    box(o, 4.61, 1.69, 1.66, 0.15, charcoal, 0, -0.39, 0);
    box(o, 2, 0.48, 0.97, 0.16, charcoal, 0, 1.54, 0);
    box(o, 1.28, 0.55, 0.21, 0.075, charcoal, -1.23, 0.93, 0.78);
    box(o, 0.94, 0.32, 0.09, 0.03, 0xffce73, -1.23, 0.93, 0.91);
    const shutter = cyl(o, 0.32, 0.32, 0.28, orange, 1.55, 1.53, 0);
    const glass = group(o, 0, -0.2, 0.75);
    for (let [r, z, c] of [
      [1.16, 0, 0x757674],
      [1.07, 0.17, charcoal],
      [0.88, 0.37, 0x343b47],
      [0.72, 0.53, 0x10131c],
    ])
      cyl(glass, r, r, 0.35, c, 0, 0, z).rotation.x = PI / 2;
    ring(glass, 0.82, 0.042, gold, 0, 0, 0.71);
    sphere(glass, 0.53, 0.53, 0.18, mat(0x182345, 0.56, 0.16), 0, 0, 0.72);
    sphere(glass, 0.12, 0.075, 0.03, ivory, -0.21, 0.21, 0.89);
    stamp(o, "SK", 0.86, "#191919", 1.44, 0.92, 0.83, 122);
    const flash = sphere(o, 0.25, 0.18, 0.06, flat(0xffffff), -1.23, 0.93, 1);
    animate = (t) => {
      idle(o, t);
      glass.position.z = 0.76 + 0.12 * sin(t * 3) + 0.48 * impulse;
      shutter.position.y = 1.58 - 0.23 * impulse;
      flash.scale.setScalar(0.03 + impulse ** 10 * 1.6);
    };
  }
  function cartridges() {
    const items = Array.from({ length: 9 }, (_, j) => {
      const o = deck(),
        col = palette[j % 5];
      box(o, 2.98, 3.52, 0.53, 0.15, col);
      box(o, 2.49, 1.75, 0.06, 0.02, ivory, 0, 0.12, 0.27);
      stamp(o, num(j), 1.8, "#1b1a17", 0, 0.14, 0.32, 161);
      for (let i = 0; i < 9; i++)
        box(o, 0.125, 0.37, 0.056, 0, 0xb59756, (i - 4) * 0.214, -1.5, 0.27);
      for (let i = 0; i < 3; i++)
        box(o, 0.77, 0.046, 0.04, 0, charcoal, -0.77, 1.21 + i * 0.127, 0.27);
      return o;
    });
    let at = selection;
    animate = (t) => {
      const delta = selection - at;
      at =
        (at +
          (delta - Math.round(delta / items.length) * items.length) *
            (paused ? 1 : 0.14) +
          items.length) %
        items.length;
      items.forEach((o, i) => {
        const d = ((i - at + 13.5) % 9) - 4.5;
        o.visible = abs(d) < 2.6;
        o.position.set(
          1.35 * d,
          0.15 * sin(2 * t + i) - abs(d) * 0.17,
          -1.6 * abs(d),
        );
        o.rotation.set(
          0.16,
          -0.38 * d + 0.18 * sin(t) + pointer.x * 0.28,
          d * 0.11 + 0.08 * sin(t) + 0.13 * impulse,
        );
      });
    };
  }
  function switches() {
    const o = deck(),
      parts = [];
    for (let i = 0; i < 4; i++) {
      let p = group(o);
      parts.push(p);
      box(p, 3.05, 0.44, 2.45, 0.13, [charcoal, cobalt, gold, ivory][i]);
      if (i < 3)
        for (let s of [-1, 1])
          for (let j of [-1, 1])
            cyl(p, 0.11, 0.11, 0.37, 0xaa8859, 1.16 * s, 0.37, 0.84 * j);
      stamp(
        p,
        ["TOOLS", "DATA", "API", "UI"][i],
        1.14,
        i === 3 || i === 2 ? "#1c1b19" : "#ffffff",
        0,
        0,
        1.238,
        67,
      );
    }
    const cap = group(o, 0, 2.05, 0);
    box(cap, 1.9, 0.69, 1.68, 0.21, orange);
    stamp(cap, "</>", 1.55, "white", 0, 0.36, 0, 92).rotation.x = -PI / 2;
    animate = (t) => {
      o.rotation.set(
        0.44 + 0.09 * cos(t) + pointer.y * 0.1,
        -0.5 + 0.35 * sin(t) + pointer.x * 0.36,
        0,
      );
      parts.forEach((p, j) => {
        p.position.y = (j - 2) * (0.94 + 0.09 * sin(2 * t) - 0.3 * impulse);
        p.position.z +=
          ((selection === 3 - j ? 0.72 : 0) - p.position.z) *
          (paused ? 1 : 0.14);
      });
      cap.position.y = 1.95 + 0.26 * sin(t * 2) - impulse * 0.86;
    };
  }
  function laptop() {
    const o = deck(),
      base = group(o, 0, -1.04, 0),
      lid = group(base, 0, 0, -1);
    box(base, 4.58, 0.26, 2.48, 0.105, ivory);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 11; j++)
        box(
          base,
          0.313,
          0.08,
          0.24,
          0.031,
          i === 3 && j === 10 ? orange : charcoal,
          j * 0.36 - 1.8,
          0.16,
          i * 0.31 - 0.78,
        );
    box(base, 1.38, 0.03, 0.58, 0.01, 0xbfb8a8, 0, 0.132, 0.77);
    box(lid, 4.5, 2.99, 0.26, 0.12, charcoal, 0, 1.5, 0);
    box(lid, 4.18, 2.66, 0.045, 0.015, 0x141721, 0, 1.5, 0.13);
    const nodes = selection.path.map((label, i) => {
      const x = (i - 1.5) * 0.94;
      if (i < 3) box(lid, 0.94, 0.042, 0.03, 0, ivory, x + 0.47, 1.42, 0.19);
      const node = box(lid, 0.64, 0.64, 0.13, 0.09, charcoal, x, 1.42, 0.225);
      stamp(lid, num(i), 0.61, "#ffffff", x, 1.42, 0.31, 102);
      const caption = stamp(
        lid,
        label,
        3.68,
        "#ffcc54",
        0,
        0.65,
        0.23,
        Math.min(35, 425 / label.length),
      );
      return { node, caption };
    });
    stamp(
      lid,
      "FLOW / " + num(selection.index),
      2,
      "#ffffff",
      -0.88,
      2.35,
      0.2,
      43,
    );
    const marker = box(lid, 0.45, 0.09, 0.04, 0.02, gold, 0, 1.91, 0.2);
    animate = (t) => {
      idle(o, t);
      o.rotation.x += 0.19;
      lid.rotation.x = -0.29 + 0.45 * impulse;
      marker.position.x = (selection.step - 1.5) * 0.94;
      marker.position.y = 1.92 + 0.04 * sin(t * 5);
      nodes.forEach(({ node, caption }, j) => {
        caption.visible = j === selection.step;
        node.material.color.set(
          j === selection.step
            ? palette[(selection.index + 2) % 4]
            : j < selection.step
              ? 0x267262
              : charcoal,
        );
      });
    };
  }
  function search() {
    const blocks = [];
    for (let i = 0; i < 7; i++) {
      const d = deck();
      const b = box(d, 0.71, 0.84, 0.78, 0.1, ivory);
      stamp(
        d,
        String([2, 5, 8, 11, 14, 18, 23][i]),
        0.66,
        "#171719",
        0,
        0,
        0.4,
        129,
      );
      blocks.push([d, b]);
    }
    const lens = deck();
    ring(lens, 0.605, 0.102, orange);
    box(lens, 0.19, 0.99, 0.19, 0.07, charcoal, 0.75, -0.74, 0).rotation.z =
      0.78;
    animate = (t) => {
      rig.rotation.x = 0.22 + 0.15 * sin(t);
      rig.rotation.y = yaw + pointer.x * 0.25;
      const { mid, lo, hi } = selection;
      blocks.forEach(([d, b], j) => {
        d.position.x = (j - 3) * 0.814;
        d.position.y +=
          ((j === mid ? 0.34 : j < lo || j > hi ? -1.14 : -0.34) -
            d.position.y) *
          (paused ? 1 : 0.17);
        b.material.color.set(
          j === mid ? gold : j < lo || j > hi ? 0x89837a : ivory,
        );
      });
      lens.position.x +=
        ((mid - 3) * 0.814 - lens.position.x) * (paused ? 1 : 0.18);
      lens.position.y = 1.43 + 0.19 * sin(t * 3);
      lens.rotation.z = 0.24 * cos(t) + 0.37 * impulse;
    };
  }
  function branches() {
    const o = deck(),
      nodes = [];
    for (let x of [-0.9, 0.9])
      box(o, 0.13, x < 0 ? 4.6 : 2.3, 0.13, 0.06, charcoal, x, 0, 0);
    for (let s of [-1, 1])
      tube(
        o,
        [
          [-0.9, 2.04 * s, 0],
          [-0.45, 1.45 * s, 0],
          [0.63, 1.3 * s, 0],
          [0.9, 1.05 * s, 0],
        ],
        0.07,
        charcoal,
      );
    [
      [-0.9, 2],
      [-0.9, 0.7],
      [0.9, 0.94],
      [0.9, -0.8],
      [-0.9, -1],
      [-0.9, -2.1],
    ].forEach(([x, y], j) => {
      const d = group(o, x, y, 0);
      nodes.push(d);
      sphere(d, 0.39, 0.39, 0.39, palette[j % 4]);
      stamp(d, num(j), 0.61, "#fff", 0, 0, 0.4, 111);
    });
    animate = (t) => {
      idle(o, t);
      o.rotation.z = -0.27;
      nodes.forEach((n, j) =>
        n.scale.setScalar(
          1 +
            0.08 * sin(j + t * 3) +
            (selection === j ? 0.48 : 0.04) * (0.88 + impulse),
        ),
      );
    };
  }
  function writing() {
    const o = deck(),
      sheet = printout(o, 0, 1.07, -0.91),
      buttons = [];
    box(o, 4.6, 1.06, 2.74, 0.31, gold, 0, -1, 0);
    box(o, 4.1, 0.52, 1.83, 0.18, charcoal, 0, -0.57, 0.22);
    cyl(o, 0.34, 0.34, 4.62, charcoal, 0, 0.03, -0.61).rotation.z = PI / 2;
    for (const s of [-1, 1])
      cyl(o, 0.41, 0.41, 0.27, orange, 2.25 * s, 0.03, -0.61).rotation.z =
        PI / 2;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 9; j++) {
        const k = cyl(
          o,
          0.183,
          0.19,
          0.25,
          i === 2 && j === 8 ? orange : ivory,
          (j - 4) * 0.424,
          -0.198,
          i * 0.47 - 0.35,
          24,
        );
        buttons.push(k);
      }
    box(o, 2, 0.16, 0.23, 0.07, ivory, 0, -0.41, 1.14);
    animate = (t) => {
      idle(o, t);
      o.rotation.x += 0.35;
      sheet.position.x = 0.35 * sin(2 * t);
      sheet.position.y = 0.89 + 0.2 * cos(4 * t) + 0.54 * impulse;
      buttons.forEach(
        (k, i) =>
          (k.position.y =
            -0.2 - 0.17 * pow(Math.max(0, cos(7 * t - i * 2.4)), 12)),
      );
    };
  }
  function book() {
    const o = deck(),
      hinge = group(o, -0.02, 0, 0.32);
    for (let s of [-1, 1]) {
      box(o, 2.26, 3.47, 0.29, 0.09, cobalt, s * 1.16, 0, 0);
      box(o, 2.08, 3.23, 0.24, 0.06, ivory, s * 1.14, 0, 0.22);
      for (let i = 0; i < 9; i++)
        box(
          o,
          1.44,
          0.046,
          0.02,
          0,
          i === 0 ? orange : charcoal,
          s * 1.14,
          1.14 - i * 0.27,
          0.35,
        );
    }
    box(hinge, 2, 3.14, 0.045, 0.02, ivory, 1, 0, 0.07);
    stamp(hinge, "</>", 1.8, "#222", 1, 0, 0.105, 95);
    animate = (t) => {
      idle(o, t);
      hinge.rotation.y = -0.24 - 0.4 * (1 + sin(t * 2)) - 1.77 * impulse;
      o.rotation.z = 0.16;
    };
  }
  function printer() {
    const o = deck(),
      sheet = printout(o, 0, 1.1, -0.46);
    box(o, 4.52, 2, 2.19, 0.29, ivory, 0, -0.93, 0);
    box(o, 4.14, 0.95, 0.13, 0.06, charcoal, 0, -1.21, 1.07);
    box(o, 3.55, 0.29, 0.49, 0.09, charcoal, 0, 0.07, -0.47);
    box(o, 3.24, 0.12, 1.28, 0.055, 0xa9a590, 0, -1.51, 1.64);
    box(o, 2.76, 0.034, 0.95, 0.01, ivory, 0, -1.42, 1.58);
    for (let i = 0; i < 3; i++)
      cyl(o, 0.108, 0.108, 0.12, palette[i], 1.72 - i * 0.35, 0.1, 0.56);
    stamp(o, "SK", 0.83, "#222", -1.53, -0.41, 1.12, 111);
    animate = (t) => {
      idle(o, t);
      o.rotation.x += 0.14;
      sheet.position.y = 0.82 + 0.32 * sin(2 * t) - 1.96 * impulse;
    };
  }
  function messenger(lost) {
    const { body, arms, head, eyes } = bot();
    body.scale.setScalar(0.93);
    const item = deck();
    if (lost) {
      box(item, 1.3, 1.26, 0.65, 0.19, orange);
      stamp(item, "?", 1.24, "white", 0, 0, 0.34, 175);
    } else {
      box(item, 2.45, 1.53, 0.145, 0.07, ivory);
      for (let s of [-1, 1])
        tube(
          item,
          [
            [s * 1.16, 0.68, 0.081],
            [s * 0.6, 0.24, 0.081],
            [0, -0.12, 0.081],
          ],
          0.026,
          charcoal,
        );
      cyl(item, 0.21, 0.21, 0.1, orange, 0, -0.13, 0.1).rotation.x = PI / 2;
    }
    animate = (t) => {
      body.position.y = 0.17 * sin(2 * t);
      body.rotation.y = 0.15 * sin(t) + pointer.x * 0.28;
      head.rotation.z = (lost ? 0.35 : 0.13) * sin(2 * t);
      eyes.forEach(
        (e) => (e.scale.y = 1 - 0.93 * pow(Math.max(0, cos(3 * t)), 85)),
      );
      arms.forEach((arm, j) => arm.rotation.set(-1.37, 0.09, j ? 0.55 : -0.55));
      item.position.set(
        lost ? 1.72 * cos(t * 2) : 0.17 * sin(t),
        -0.98 + 0.13 * sin(t * 2) + impulse * 2.65,
        1.36,
      );
      item.rotation.set(0.18, impulse * 6.28, 0.15 * sin(2 * t));
    };
  }
  const builders = {
    home: bytepress,
    about: cameraModel,
    projects: cartridges,
    skills: switches,
    detail: laptop,
    dsa: search,
    experience: branches,
    blog: writing,
    post: book,
    resume: printer,
    contact: () => messenger(false),
    missing: () => messenger(true),
  };
  renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(ratio);
  lighting();
  builders[kind]();
  if (!["home", "dsa"].includes(kind)) shade(rig, 6.1, 1, 0, -2.65, 0, 0.32);

  let paused = false,
    visible = false,
    clock = 0.55,
    prev = 0,
    down,
    request = 0;
  function draw(dt = 0) {
    clock += dt;
    impulse = Math.max(0, impulse - dt * 1.21);
    yaw += (drag - yaw) * 0.15;
    rig.rotation.y = yaw;
    animate(clock * 0.64);
    renderer.render(scene, camera);
    if (fence) gl.deleteSync(fence);
    fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    run();
  }
  let width, height;
  function resize(w, h) {
    if (!w || !h || (w === width && h === height)) return;
    width = w;
    height = h;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    rig.scale.setScalar(Math.min(1, camera.aspect * 0.99));
    renderer.setSize(w, h, false);
    draw();
  }
  // Keep at most one animated frame in flight. Slow GPUs can skip stale poses
  // rather than queuing draw calls behind input and page compositing.
  const gl = renderer.getContext();
  let fence = null;
  function tick(now) {
    request = 0;
    if (fence) {
      if (gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) {
        run();
        return;
      }
      gl.deleteSync(fence);
      fence = null;
      present?.();
    }
    if (paused || !visible) return;
    if (now - prev >= 30) {
      draw(Math.min(0.14, (now - prev) / 1000));
      prev = now;
    }
    run();
  }
  function run() {
    if (!request && (fence || (!paused && visible)))
      request = requestAnimationFrame(tick);
  }
  const ray = new T.Raycaster();
  function point(e) {
    pointer.x = 2 * e.x - 1;
    pointer.y = 1 - 2 * e.y;
  }
  function trigger(id) {
    impulse = paused ? 0 : 1;
    tap?.(id);
    if (paused) {
      impulse = 0;
      draw();
    }
  }
  const events = {};
  events.pointerdown = (e) => {
    point(e);
    down = [e.clientX, e.clientY, drag];
  };
  events.pointermove = (e) => {
    point(e);
    if (down) drag = down[2] + (e.clientX - down[0]) * 0.013;
    if (paused && down) {
      yaw = drag;
      draw();
    }
  };
  events.dblclick = () => {
    drag = 0;
    pointer.x = 0;
    pointer.y = 0;
    if (paused) {
      yaw = 0;
      draw();
    }
  };
  events.pointerleave = () => {
    if (!down) {
      pointer.x = 0;
      pointer.y = 0;
    }
  };
  events.pointercancel = () => (down = null);
  events.pointerup = (e) => {
    if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 9) {
      ray.setFromCamera(pointer, camera);
      trigger(ray.intersectObjects(hit)[0]?.object.userData.index);
      onTap();
    }
    down = null;
  };
  return {
    trigger,
    resize,
    input(e) {
      events[e.type]?.(e);
    },
    visibility(value) {
      visible = value;
      prev = 0;
      run();
    },

    select(value) {
      if (value !== undefined) {
        selection = value;
        if (paused) {
          draw();
        }
      }
    },
    pause(value) {
      paused = value;
      run();
    },
    dispose() {
      cancelAnimationFrame(request);
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
      });
      if (fence) gl.deleteSync(fence);
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
