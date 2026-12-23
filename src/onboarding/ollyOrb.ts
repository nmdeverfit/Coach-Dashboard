// @ts-nocheck
/* Olly, the AI orb, ported from the Clients Tagging artifact (its `startOlly`): draws into `box` and animates until
   the returned cleanup runs. Kept as shipped; types are off. */
let uid = 0;
export function startOlly(box) {
  const EXPORT = {
      purpose: "look",
      loop: !1,
      colorMul: 0.6,
      auraK: 1,
      cfg: {
        blur: 80,
        backdrop: { on: !0, op: 45, blur: 16, size: 112, y: 6 },
        adj: {
          all: { h: -2, s: 4, l: -13 },
          blue: { h: 0, s: 0, l: 0 },
          pink: { h: 0, s: 0, l: 0 },
          purple: { h: 0, s: 0, l: 0 },
        },
      },
    },
    STAR_D = (() => {
      let d = "";
      for (let i = 0; i < 10; i++) {
        const r2 = i % 2 ? 3.1 : 7,
          a = -Math.PI / 2 + (i * Math.PI) / 5;
        d +=
          (i ? "L" : "M") +
          (Math.cos(a) * r2).toFixed(2) +
          " " +
          (Math.sin(a) * r2).toFixed(2);
      }
      return d + "Z";
    })();
  function ollySVG() {
    const p2 = "o" + uid++ + "_",
      eye = (side, x2) => `
            <g data-part="eyePos${side}" transform="translate(${x2} 49)"><g data-part="eye${side}">
              <path data-eye="pill" d="M0 -3V3" stroke-width="8" stroke-linecap="round" stroke="white"/>
              <path data-eye="happy" d="M-5.6 2.6A5.6 5.4 0 0 1 5.6 2.6" stroke-width="4.2" stroke-linecap="round" stroke="white" opacity="0"/>
              <path data-eye="cross" d="M-4.2 -4.2L4.2 4.2M4.2 -4.2L-4.2 4.2" stroke-width="3.8" stroke-linecap="round" stroke="white" opacity="0"/>
              <path data-eye="calm" d="M-5 -1.8Q0 4.6 5 -1.8" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" stroke="white" opacity="0"/>
              <path data-eye="star" d="${STAR_D}" fill="white" stroke="white" stroke-width="2.2" stroke-linejoin="round" opacity="0" filter="url(#${p2}starGlow)"/>
            </g></g>`;
    return `
  <svg viewBox="0 0 200.564 189.007" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Olly">
  <defs>
    <filter id="${p2}l3" x="0" y="45.9489" width="139.783" height="138.7" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="19.25"/></filter>
    <filter id="${p2}l2" x="9.09459" y="0" width="162.784" height="116.6" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="19.25"/></filter>
    <filter id="${p2}l1" x="78.23" y="38.4373" width="122.334" height="150.57" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="19.25"/></filter>
    <filter id="${p2}bPurple" x="35.4709" y="57.1041" width="165.569" height="160.59" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur data-blob-blur stdDeviation="16.4324"/></filter>
    <filter id="${p2}bBlue" x="-14.3245" y="-20.0678" width="171.793" height="181.752" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur data-blob-blur stdDeviation="16.4324"/></filter>
    <filter id="${p2}bPink" x="-28.0179" y="12.2916" width="161.571" height="175.066" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur data-blob-blur stdDeviation="16.4324"/></filter>
    \x3C!-- inner shadow của orb (giữ thông số Figma, nới vùng filter để chứa các dáng biến hình) -->
    <filter id="${p2}ii" x="10" y="10" width="180" height="175" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
      <feFlood flood-opacity="0" result="BackgroundImageFix"/>
      <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape"/>
      <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
      <feOffset dy="4.66667"/><feGaussianBlur stdDeviation="11.6667"/>
      <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"/>
      <feColorMatrix data-ii="0.25" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0"/>
      <feBlend mode="normal" in2="shape" result="e1"/>
      <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
      <feMorphology radius="4.66667" operator="erode" in="SourceAlpha"/>
      <feOffset dy="-4.66667"/><feGaussianBlur stdDeviation="7.58333"/>
      <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"/>
      <feColorMatrix data-ii="1" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0"/>
      <feBlend mode="normal" in2="e1"/>
    </filter>
    <filter id="${p2}f10" x="82.163" y="43.067" width="76.9411" height="89.0485" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="9.66355"/></filter>
    <filter id="${p2}f11" x="100.645" y="56.8726" width="47.7668" height="77.5818" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="5.79813"/></filter>
    <filter id="${p2}f12" x="94.9023" y="59.6609" width="47.2959" height="57.2885" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="1.93271"/></filter>
    <filter id="${p2}f13" x="93.0469" y="56.7873" width="50.326" height="54.8039" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="2.89907"/></filter>
    <filter id="${p2}f14" x="105.591" y="64.2945" width="34.9826" height="39.1566" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="1.93271"/></filter>
    <filter id="${p2}f15" x="-3.77331" y="117.848" width="90.9923" height="90.9141" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="9.66355"/></filter>
    <filter id="${p2}f16" x="3.71832" y="140.925" width="66.857" height="55.508" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="4.83178"/></filter>
    <linearGradient id="${p2}g0" x1="130.899" y1="79.2586" x2="117.204" y2="87.7404" gradientUnits="userSpaceOnUse"><stop stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
    <linearGradient id="${p2}g1" x1="138.806" y1="104.638" x2="102.168" y2="66.7364" gradientUnits="userSpaceOnUse"><stop stop-color="white"/><stop offset="0.735428" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
    <linearGradient id="${p2}g2" x1="138.806" y1="104.627" x2="102.168" y2="66.7247" gradientUnits="userSpaceOnUse"><stop stop-color="white"/><stop offset="0.735428" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
    <filter id="${p2}bd" x="-45" y="-40" width="280" height="275" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur data-bd-blur stdDeviation="16"/></filter>
    \x3C!-- Mask quả cầu (alpha): viền biến hình + 3 chấm tròn (Suy nghĩ). Mọi mảng màu đều nằm trong đây.
         Dùng mask thay clipPath để viền có thể fade khi thu nhỏ thành chấm. -->
    <mask id="${p2}orbClip" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="-50" y="-50" width="300" height="290">
      <path data-part="clipShape" fill="white" d="M48.4299 100.555C48.4299 74.7816 69.3233 53.8883 95.0965 53.8883C120.87 53.8883 141.763 74.7816 141.763 100.555C141.763 126.328 120.87 147.222 95.0965 147.222C69.3233 147.222 48.4299 126.328 48.4299 100.555Z"/>
      <circle data-part="dot0" r="0" fill="white"/><circle data-part="dot1" r="0" fill="white"/><circle data-part="dot2" r="0" fill="white"/>
    </mask>

    \x3C!-- eye rolling 2 (bỏ inner shadow trắng 25% của Figma: trên mắt trắng không nhìn thấy, chỉ tốn render) -->
    \x3C!-- glow trắng nhẹ quanh mắt ngôi sao -->
    <filter id="${p2}starGlow" x="-150%" y="-150%" width="400%" height="400%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="1.8" result="b"/>
      <feFlood flood-color="white" flood-opacity="0.55"/><feComposite in2="b" operator="in" result="g"/>
      <feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <mask id="${p2}ck1Line" maskUnits="userSpaceOnUse" x="-60" y="-60" width="320" height="310">
      <path data-part="ck1LineOut" fill="white" stroke="white" stroke-linejoin="round"/>
      <path data-part="ck1LineIn" fill="black" stroke="black" stroke-linejoin="round"/>
    </mask>
    <mask id="${p2}ck2Line" maskUnits="userSpaceOnUse" x="-60" y="-60" width="320" height="310">
      <path data-part="ck2LineOut" fill="white" stroke="white" stroke-linejoin="round"/>
      <path data-part="ck2LineIn" fill="black" stroke="black" stroke-linejoin="round"/>
    </mask>
    <mask id="${p2}eyeMask" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="-40" y="-40" width="180" height="180">
      <path data-part="eyeMaskShape" d="M0 49.7952a49.7952 49.7952 0 1 0 99.5904 0a49.7952 49.7952 0 1 0 -99.5904 0Z" fill="white"/>
    </mask>
  </defs>

  <g data-part="body">
    <g data-part="aura">
      \x3C!-- Blur nền: layer dưới cùng, tông theo 3 màu của quả cầu để quả cầu nổi trên nền trắng -->
      <g data-part="backdrop">
        <g filter="url(#${p2}bd)">
          <g data-part="bdBlue"><circle cx="95.1" cy="84" r="32" fill="#184EFF"/></g>
          <g data-part="bdPurple"><circle cx="111" cy="114" r="30" fill="#9858FF"/></g>
          <g data-part="bdPink"><circle cx="78" cy="110" r="28" fill="#F786A5"/></g>
        </g>
      </g>
      \x3C!-- light (glow ngoài quả cầu) -->
      <g opacity="0.8">
        <g data-part="light03"><g opacity="0.6" filter="url(#${p2}l3)">
          <path d="M72.6112 112.079C87.4333 126.232 107.477 129.297 99.449 137.705C91.421 146.112 63.2065 151.604 48.3844 137.452C33.5623 123.299 37.7453 94.8608 45.7734 86.4531C53.8014 78.0453 57.7891 97.9261 72.6112 112.079Z" fill="#F786A5"/>
        </g></g>
        <g data-part="light02"><g opacity="0.6" filter="url(#${p2}l2)">
          <path d="M90.4871 71.0906C66.8074 72.4929 48.2494 84.4068 47.6111 73.6298C46.9729 62.8528 64.8813 39.9704 88.5611 38.5681C112.241 37.1657 132.725 57.7744 133.363 68.5514C134.001 79.3284 114.167 69.6882 90.4871 71.0906Z" fill="#DEACE7"/>
        </g></g>
        <g data-part="light01"><g opacity="0.6" filter="url(#${p2}l1)">
          <path d="M127.084 113.747C123.805 93.5175 109.671 78.9781 121.147 77.118C132.622 75.258 158.434 87.9043 161.713 108.134C164.992 128.364 144.496 148.516 133.021 150.376C121.546 152.236 130.363 133.977 127.084 113.747Z" fill="#9298F7"/>
        </g></g>
      </g>
    </g>

    \x3C!-- ck2 / ck1: vòng kính, viền đi theo dáng quả cầu -->
    \x3C!-- Vẽ bằng stroke quanh chính viền orb: dải cách đều viền (round join) nên ôm đều mọi dáng.
         Với hình tròn: ck1 = r54, ck2 = r61 như Figma. Nét viền 1px (stroke-opacity .2) lấy bằng mask. -->
    <g data-part="rings">
      <path data-part="ck2" fill="none" stroke="white" stroke-opacity="0.1" stroke-linejoin="round"/>
      <g mask="url(#${p2}ck2Line)"><rect x="-60" y="-60" width="320" height="310" fill="white" fill-opacity="0.2"/></g>
      <path data-part="ck1" fill="none" stroke="white" stroke-opacity="0.3" stroke-linejoin="round"/>
      <g mask="url(#${p2}ck1Line)"><rect x="-60" y="-60" width="320" height="310" fill="white" fill-opacity="0.2"/></g>
    </g>

    \x3C!-- orb -->
    <g filter="url(#${p2}ii)">
      <g mask="url(#${p2}orbClip)">
        <rect x="0" y="0" width="200.564" height="189.007" fill="white"/>
        <g data-part="purple"><g filter="url(#${p2}bPurple)">
          <path d="M114.043 101.796C127.979 101.132 144.066 93.1619 153.799 103.27C163.882 113.742 159.433 130.828 155.552 144.906C151.962 157.93 146.827 174.291 133.627 176.446C121.046 178.5 115.647 160.986 105.596 153.062C99.9307 148.596 92.4855 147.404 88.8445 141.142C82.5526 130.322 71.9739 117.381 78.7214 106.845C85.5213 96.2275 101.546 102.391 114.043 101.796Z" fill-rule="evenodd" clip-rule="evenodd" fill="#9858FF"/>
        </g></g>
        <g data-part="blue"><g filter="url(#${p2}bBlue)">
          <path d="M71.6806 21.2614C79.8458 19.4415 88.274 27.9765 91.8337 35.6291C95.3703 43.232 85.9432 52.9116 89.8519 60.3256C93.5404 67.3218 105.945 64.4483 110.449 70.9378C115.347 77.9957 118.567 88.3711 114.62 96.0146C110.712 103.583 99.3805 102.393 92.0351 106.599C84.7706 110.759 80.0283 120.647 71.6806 120.604C63.3264 120.56 58.8546 110.295 51.448 106.386C43.5921 102.239 29.2108 105.708 27.0108 97.0252C24.4794 87.0347 41.6631 81.2192 42.4662 70.9378C43.1668 61.9705 26.9092 55.161 30.9088 47.1268C34.784 39.3426 48.7769 48.2295 56.0763 43.5988C63.8444 38.6707 62.7259 23.2572 71.6806 21.2614Z" fill-rule="evenodd" clip-rule="evenodd" fill="#184EFF"/>
        </g></g>
        <g data-part="pink"><g filter="url(#${p2}bPink)">
          <path d="M49.1647 53.3889C62.2689 52.7673 70.513 70.084 79.6643 79.5501C89.1452 89.3572 83.3134 94.979 79.6643 108.164C76.2886 120.36 101.413 144.114 89.0009 146.132C77.1706 148.056 49.8237 130.253 40.3732 122.833C35.0462 118.65 28.0455 117.533 24.6219 111.669C18.7056 101.536 8.75847 89.4171 15.1031 79.5501C21.497 69.6064 37.4142 53.9463 49.1647 53.3889Z" fill-rule="evenodd" clip-rule="evenodd" fill="#F786A5"/>
        </g></g>

        \x3C!-- Top Light -->
        <g data-part="topLight">
          <g opacity="0.5" filter="url(#${p2}f10)"><path d="M137.779 112.229C133.286 116.127 130.454 98.8432 121.143 85.7674C111.833 72.6917 97.8648 67.6138 102.357 63.7152C106.85 59.8166 120.4 64.5716 129.71 77.6474C139.021 90.7232 142.271 108.33 137.779 112.229Z" fill="white"/></g>
          <g opacity="0.3" filter="url(#${p2}f11)" data-part="sheen"><path d="M132.966 122.304C128.188 126.451 128.57 106.294 124.999 96.3551C121.161 85.6711 107.655 75.0128 113.837 69.6476C118.616 65.501 129.398 71.888 136.262 95.2987C137.026 103.829 137.745 118.157 132.966 122.304Z" fill="white"/></g>
          <g opacity="0.8" filter="url(#${p2}f12)"><path d="M135.887 112.61C131.212 116.168 129.516 98.9518 121.167 85.4726C112.819 71.9934 94.8566 68.4277 99.5321 64.8696C104.208 61.3116 121.778 64.5326 130.127 78.0118C138.475 91.491 140.563 109.052 135.887 112.61Z" fill="url(#${p2}g0)"/></g>
          <g filter="url(#${p2}f13)"><path d="M135.944 105.36C132.254 108.562 133.393 93.2653 125.631 83.6535C113.346 68.4396 95.6515 66.5493 99.3414 63.3472C103.031 60.145 122.447 67.4499 129.654 77.5725C136.862 87.6951 139.634 102.158 135.944 105.36Z" fill="url(#${p2}g1)"/></g>
          <g filter="url(#${p2}f14)"><path d="M134.798 98.9193C131.108 102.121 133.394 93.2536 125.632 83.6418C113.346 68.428 106.791 73.0306 110.481 69.8284C114.171 66.6263 122.447 67.4382 129.655 77.5608C136.862 87.6834 138.488 95.7172 134.798 98.9193Z" fill="url(#${p2}g2)"/></g>
        </g>
        \x3C!-- Bottom Light -->
        <g>
          <g opacity="0.9" filter="url(#${p2}f15)"><ellipse cx="41.7229" cy="163.305" rx="22.6451" ry="29.2346" transform="rotate(-45.1708 41.7229 163.305)" fill="#FAF2E8"/></g>
          <g opacity="0.9" filter="url(#${p2}f16)"><ellipse cx="37.1468" cy="168.679" rx="23.8609" ry="17.958" transform="rotate(-7.8963 37.1468 168.679)" fill="white"/></g>
        </g>
      </g>
    </g>

    \x3C!-- 3 chấm Suy nghĩ tô gradient theo design (phủ lên chấm lấy màu quả cầu, hiện dần khi quả cầu thành chấm) -->
    <linearGradient id="${p2}dotGrad" gradientUnits="userSpaceOnUse" x1="${DOT_GRAD.x1}" y1="${DOT_GRAD.y1}" x2="${DOT_GRAD.x2}" y2="${DOT_GRAD.y2}">${DOT_GRAD.stops.map(([o2, c]) => `<stop offset="${o2}" stop-color="${c}"/>`).join("")}</linearGradient>
    <g data-part="dotTint" opacity="0"><circle data-part="tint0" r="0" fill="url(#${p2}dotGrad)"/><circle data-part="tint1" r="0" fill="url(#${p2}dotGrad)"/><circle data-part="tint2" r="0" fill="url(#${p2}dotGrad)"/></g>

    \x3C!-- eye rolling 2: frame 99.59 đặt đúng tâm base_2 (95.2251, 100.683) -->
    <g transform="translate(45.4299 50.8878)">
      <g>
        <g mask="url(#${p2}eyeMask)">
          <g data-part="eyes">${eye("L", 36.8574)}${eye("R", 61.1426)}
            <path data-part="logoA" fill="white" opacity="0"/><path data-part="logoB" fill="white" opacity="0"/>
          </g>
        </g>
      </g>
    </g>
  </g>
  </svg>`;
  }
  const TAU = Math.PI * 2,
    osc = (t2, period, phase2 = 0) =>
      Math.sin((TAU * t2) / period + phase2) - Math.sin(phase2),
    C2 = [95.0965, 100.555],
    R0 = 46.6667,
    RING1 = 54 - R0,
    RING2 = 61 - R0,
    EYE_O = [45.4299, 50.8878],
    CE = [C2[0] - EYE_O[0], C2[1] - EYE_O[1]],
    EYE_X = { L: 36.8574, R: 61.1426 },
    EYE_Y = 49,
    N2 = 64,
    ANG = Array.from({ length: N2 }, (_, i) => -Math.PI / 2 + (TAU * i) / N2);
  function roundedPolygon(k2, phase2, R2, rc2, dy = 0) {
    const seg = TAU / k2,
      inr = R2 * Math.cos(Math.PI / k2),
      cr = (inr - rc2) / Math.cos(Math.PI / k2),
      tA = Math.atan(((inr - rc2) * Math.tan(Math.PI / k2)) / inr);
    return ANG.map((th2) => {
      const a = ((((th2 - phase2 - seg / 2) % seg) + seg) % seg) - seg / 2;
      let r2;
      if (Math.abs(a) <= tA) r2 = inr / Math.cos(a);
      else {
        const va2 = th2 - a + (Math.sign(a) * seg) / 2,
          dc2 = cr * Math.cos(th2 - va2);
        r2 = dc2 + Math.sqrt(Math.max(0, rc2 * rc2 - cr * cr + dc2 * dc2));
      }
      return [Math.cos(th2) * r2, Math.sin(th2) * r2 + dy];
    });
  }
  const SHAPES = {
      circle: ANG.map((th2) => [Math.cos(th2), Math.sin(th2)]),
      squircle: ANG.map((th2) => {
        const c = Math.cos(th2),
          s = Math.sin(th2),
          n2 = 4,
          r2 =
            1 /
            Math.pow(
              Math.pow(Math.abs(c) / 1, n2) + Math.pow(Math.abs(s) / 0.92, n2),
              1 / n2,
            );
        return [c * r2 * 0.97, s * r2 * 0.97];
      }),
      hex: roundedPolygon(6, 0, 1.13, 0.3),
      tri: roundedPolygon(3, (-5 * Math.PI) / 6, 1.5, 0.38, 0.17),
      cloud: [
        [0, -1.0586],
        [0.0968, -0.9826],
        [0.1825, -0.9177],
        [0.2924, -0.9638],
        [0.4084, -0.9859],
        [0.5216, -0.9759],
        [0.6263, -0.9373],
        [0.7155, -0.8718],
        [0.7815, -0.7815],
        [0.8229, -0.6753],
        [0.8312, -0.5554],
        [0.8244, -0.4407],
        [0.9171, -0.3799],
        [1.0158, -0.3081],
        [1.0815, -0.2151],
        [1.1189, -0.1102],
        [1.1249, 0],
        [1.1046, 0.1088],
        [1.0522, 0.2093],
        [0.9672, 0.2934],
        [0.8662, 0.3588],
        [0.869, 0.4645],
        [0.8742, 0.5841],
        [0.8504, 0.6979],
        [0.7952, 0.7952],
        [0.7169, 0.8735],
        [0.6186, 0.9259],
        [0.5081, 0.9506],
        [0.391, 0.9439],
        [0.2725, 0.8983],
        [0.1896, 0.9532],
        [0.1022, 1.0372],
        [0, 1.0945],
        [-0.1099, 1.116],
        [-0.22, 1.106],
        [-0.3249, 1.0709],
        [-0.415, 1.0019],
        [-0.4851, 0.9076],
        [-0.5294, 0.7922],
        [-0.6073, 0.7399],
        [-0.732, 0.732],
        [-0.8404, 0.6897],
        [-0.9309, 0.622],
        [-0.9957, 0.5322],
        [-1.0321, 0.4275],
        [-1.0439, 0.3167],
        [-1.0192, 0.2027],
        [-0.959, 0.0945],
        [-0.9472, 0],
        [-1.0223, -0.1007],
        [-1.061, -0.2111],
        [-1.0669, -0.3236],
        [-1.0436, -0.4323],
        [-0.9901, -0.5292],
        [-0.9098, -0.6079],
        [-0.8098, -0.6646],
        [-0.6898, -0.6898],
        [-0.5951, -0.7251],
        [-0.5637, -0.8436],
        [-0.5062, -0.947],
        [-0.4256, -1.0276],
        [-0.3279, -1.081],
        [-0.2192, -1.1022],
        [-0.1079, -1.0952],
      ],
      star: [
        [0, -1.1447],
        [0.1098, -1.1149],
        [0.2071, -1.0411],
        [0.289, -0.9526],
        [0.3595, -0.8679],
        [0.4242, -0.7936],
        [0.4888, -0.7315],
        [0.5596, -0.6819],
        [0.6408, -0.6408],
        [0.7339, -0.6023],
        [0.8383, -0.5601],
        [0.9478, -0.5066],
        [1.0428, -0.4319],
        [1.0944, -0.332],
        [1.089, -0.2166],
        [1.043, -0.1027],
        [0.9831, 0],
        [0.9256, 0.0912],
        [0.877, 0.1744],
        [0.8406, 0.255],
        [0.8179, 0.3388],
        [0.8056, 0.4306],
        [0.7983, 0.5334],
        [0.7895, 0.6479],
        [0.7689, 0.7689],
        [0.7204, 0.8778],
        [0.6336, 0.9483],
        [0.5182, 0.9695],
        [0.3959, 0.9559],
        [0.282, 0.9295],
        [0.1798, 0.9037],
        [0.0872, 0.885],
        [0, 0.878],
        [-0.0872, 0.885],
        [-0.1798, 0.9037],
        [-0.282, 0.9295],
        [-0.3959, 0.9559],
        [-0.5182, 0.9695],
        [-0.6336, 0.9483],
        [-0.7204, 0.8778],
        [-0.7689, 0.7689],
        [-0.7895, 0.6479],
        [-0.7983, 0.5334],
        [-0.8056, 0.4306],
        [-0.8179, 0.3388],
        [-0.8406, 0.255],
        [-0.877, 0.1744],
        [-0.9256, 0.0912],
        [-0.9831, 0],
        [-1.043, -0.1027],
        [-1.089, -0.2166],
        [-1.0944, -0.332],
        [-1.0428, -0.4319],
        [-0.9478, -0.5066],
        [-0.8383, -0.5601],
        [-0.7339, -0.6023],
        [-0.6408, -0.6408],
        [-0.5596, -0.6819],
        [-0.4888, -0.7315],
        [-0.4242, -0.7936],
        [-0.3595, -0.8679],
        [-0.289, -0.9526],
        [-0.2071, -1.0411],
        [-0.1098, -1.1149],
      ],
      heart: [
        [0, -0.6235],
        [0.0633, -0.6425],
        [0.1413, -0.7102],
        [0.2355, -0.7764],
        [0.3448, -0.8324],
        [0.4634, -0.8669],
        [0.5855, -0.8762],
        [0.7021, -0.8555],
        [0.8116, -0.8116],
        [0.9064, -0.7439],
        [0.9858, -0.6587],
        [1.047, -0.5596],
        [1.1058, -0.458],
        [1.14, -0.3458],
        [1.1403, -0.2268],
        [1.14, -0.1123],
        [1.109, 0],
        [1.057, 0.1041],
        [1.0147, 0.2018],
        [0.9655, 0.2929],
        [0.9134, 0.3783],
        [0.8577, 0.4585],
        [0.7975, 0.5329],
        [0.7333, 0.6018],
        [0.6717, 0.6717],
        [0.6022, 0.7338],
        [0.5312, 0.795],
        [0.4588, 0.8583],
        [0.38, 0.9175],
        [0.296, 0.9757],
        [0.2044, 1.0274],
        [0.1052, 1.0685],
        [0, 1.0814],
        [-0.1052, 1.0685],
        [-0.2044, 1.0274],
        [-0.296, 0.9757],
        [-0.38, 0.9175],
        [-0.4588, 0.8583],
        [-0.5312, 0.795],
        [-0.6022, 0.7338],
        [-0.6717, 0.6717],
        [-0.7333, 0.6018],
        [-0.7975, 0.5329],
        [-0.8577, 0.4585],
        [-0.9134, 0.3783],
        [-0.9655, 0.2929],
        [-1.0147, 0.2018],
        [-1.057, 0.1041],
        [-1.109, 0],
        [-1.14, -0.1123],
        [-1.1403, -0.2268],
        [-1.14, -0.3458],
        [-1.1058, -0.458],
        [-1.047, -0.5596],
        [-0.9858, -0.6587],
        [-0.9064, -0.7439],
        [-0.8116, -0.8116],
        [-0.7021, -0.8555],
        [-0.5855, -0.8762],
        [-0.4634, -0.8669],
        [-0.3448, -0.8324],
        [-0.2355, -0.7764],
        [-0.1413, -0.7102],
        [-0.0633, -0.6425],
      ],
      flame: [
        [0, -1.5546],
        [0.1286, -1.3061],
        [0.2209, -1.1107],
        [0.2956, -0.9744],
        [0.3488, -0.8422],
        [0.3856, -0.7213],
        [0.4727, -0.7074],
        [0.6342, -0.7728],
        [0.6658, -0.6658],
        [0.6877, -0.5644],
        [0.7156, -0.4781],
        [0.7529, -0.4024],
        [0.7944, -0.3291],
        [0.8368, -0.2538],
        [0.8759, -0.1742],
        [0.9084, -0.0895],
        [0.9386, 0],
        [0.9652, 0.0951],
        [0.9838, 0.1957],
        [0.9885, 0.2999],
        [0.9809, 0.4063],
        [0.9578, 0.5119],
        [0.9138, 0.6106],
        [0.8499, 0.6975],
        [0.7721, 0.7721],
        [0.6829, 0.8321],
        [0.586, 0.877],
        [0.4858, 0.9089],
        [0.3862, 0.9323],
        [0.2881, 0.9496],
        [0.1913, 0.9619],
        [0.0955, 0.9695],
        [0, 0.9721],
        [-0.0954, 0.9691],
        [-0.1912, 0.961],
        [-0.2877, 0.9484],
        [-0.3855, 0.9307],
        [-0.4847, 0.9069],
        [-0.5842, 0.8744],
        [-0.6802, 0.8288],
        [-0.7683, 0.7683],
        [-0.845, 0.6935],
        [-0.9078, 0.6065],
        [-0.9505, 0.508],
        [-0.9728, 0.403],
        [-0.9801, 0.2973],
        [-0.9748, 0.1939],
        [-0.9555, 0.0941],
        [-0.9287, 0],
        [-0.8992, -0.0886],
        [-0.8689, -0.1728],
        [-0.8319, -0.2523],
        [-0.7919, -0.328],
        [-0.7552, -0.4037],
        [-0.7243, -0.4839],
        [-0.7003, -0.5747],
        [-0.6792, -0.6792],
        [-0.6566, -0.8001],
        [-0.6265, -0.9377],
        [-0.3928, -0.7349],
        [-0.3084, -0.7444],
        [-0.2596, -0.8559],
        [-0.2025, -1.0178],
        [-0.1236, -1.2546],
      ],
    },
    SHAPE_KEYS = Object.keys(SHAPES),
    LOGO_MORPH = {
      pill: [
        [-4, -3],
        [-3.957, -3.5781],
        [-3.8315, -4.1438],
        [-3.6261, -4.6857],
        [-3.345, -5.1926],
        [-2.9927, -5.6529],
        [-2.5775, -6.0572],
        [-2.1085, -6.3976],
        [-1.5955, -6.6672],
        [-1.0487, -6.8597],
        [-0.4797, -6.97],
        [0.0992, -6.9974],
        [0.676, -6.9414],
        [1.2389, -6.8032],
        [1.7753, -6.5834],
        [2.2744, -6.2888],
        [2.726, -5.9256],
        [3.1208, -5.5013],
        [3.4495, -5.0239],
        [3.7052, -4.5038],
        [3.8836, -3.9524],
        [3.981, -3.3811],
        [4, -2.8015],
        [4, -2.2214],
        [4, -1.6412],
        [4, -1.0611],
        [4, -0.4809],
        [4, 0.0992],
        [4, 0.6794],
        [4, 1.2595],
        [4, 1.8397],
        [4, 2.4198],
        [4, 3],
        [3.957, 3.5781],
        [3.8315, 4.1438],
        [3.6261, 4.6857],
        [3.345, 5.1926],
        [2.9927, 5.6529],
        [2.5775, 6.0572],
        [2.1085, 6.3976],
        [1.5955, 6.6672],
        [1.0487, 6.8597],
        [0.4797, 6.97],
        [-0.0992, 6.9974],
        [-0.676, 6.9414],
        [-1.2389, 6.8032],
        [-1.7753, 6.5834],
        [-2.2744, 6.2888],
        [-2.726, 5.9256],
        [-3.1208, 5.5013],
        [-3.4495, 5.0239],
        [-3.7052, 4.5038],
        [-3.8836, 3.9524],
        [-3.981, 3.3811],
        [-4, 2.8015],
        [-4, 2.2214],
        [-4, 1.6412],
        [-4, 1.0611],
        [-4, 0.4809],
        [-4, -0.0992],
        [-4, -0.6794],
        [-4, -1.2595],
        [-4, -1.8397],
        [-4, -2.4198],
      ],
      left: [
        [-1.0606, -0.7493],
        [-0.9999, -0.7492],
        [-0.9393, -0.7491],
        [-0.8786, -0.749],
        [-0.818, -0.7489],
        [-0.7574, -0.7488],
        [-0.6967, -0.7487],
        [-0.6361, -0.7486],
        [-0.5754, -0.7485],
        [-0.5148, -0.7484],
        [-0.4541, -0.7483],
        [-0.3935, -0.7482],
        [-0.3328, -0.7481],
        [-0.2722, -0.748],
        [-0.2116, -0.7479],
        [-0.1509, -0.7478],
        [-0.0903, -0.7477],
        [-0.0296, -0.7476],
        [0.031, -0.7476],
        [0.0917, -0.7475],
        [0.1523, -0.7473],
        [0.2129, -0.7472],
        [0.2667, -0.7267],
        [0.3053, -0.683],
        [0.3258, -0.6259],
        [0.3464, -0.5688],
        [0.3669, -0.5118],
        [0.3875, -0.4547],
        [0.408, -0.3976],
        [0.4285, -0.3406],
        [0.4572, -0.2876],
        [0.4081, -0.2608],
        [0.3498, -0.2771],
        [0.2891, -0.2776],
        [0.2285, -0.2781],
        [0.1679, -0.2785],
        [0.1072, -0.279],
        [0.0466, -0.2795],
        [-0.0141, -0.28],
        [-0.0747, -0.2804],
        [-0.1354, -0.2808],
        [-0.196, -0.2813],
        [-0.2566, -0.2818],
        [-0.3173, -0.2822],
        [-0.3779, -0.2827],
        [-0.4386, -0.2832],
        [-0.4992, -0.2836],
        [-0.5598, -0.284],
        [-0.6135, -0.3099],
        [-0.6658, -0.3406],
        [-0.7181, -0.3713],
        [-0.7704, -0.4019],
        [-0.8227, -0.4326],
        [-0.8751, -0.4632],
        [-0.9274, -0.4939],
        [-0.9797, -0.5246],
        [-1.032, -0.5553],
        [-1.0843, -0.5859],
        [-1.1367, -0.6166],
        [-1.189, -0.6472],
        [-1.2378, -0.6829],
        [-1.2365, -0.7323],
        [-1.1819, -0.7495],
        [-1.1212, -0.7494],
      ],
      right: [
        [0.3317, 0.0432],
        [0.4027, 0.0423],
        [0.4737, 0.0414],
        [0.5246, 0.0115],
        [0.5016, -0.0554],
        [0.4778, -0.1223],
        [0.4541, -0.1893],
        [0.4168, -0.2491],
        [0.4595, -0.2841],
        [0.5284, -0.2725],
        [0.5994, -0.2725],
        [0.6705, -0.2725],
        [0.7415, -0.2725],
        [0.8126, -0.2725],
        [0.8836, -0.2725],
        [0.9546, -0.2725],
        [1.0257, -0.2725],
        [1.0956, -0.2641],
        [1.1535, -0.2257],
        [1.1803, -0.1608],
        [1.2042, -0.0939],
        [1.2282, -0.0271],
        [1.2438, 0.0349],
        [1.1736, 0.0456],
        [1.1026, 0.0453],
        [1.0316, 0.045],
        [0.9605, 0.0447],
        [0.8895, 0.0444],
        [0.8184, 0.044],
        [0.7474, 0.0438],
        [0.6764, 0.0435],
        [0.6076, 0.0515],
        [0.5971, 0.1125],
        [0.6168, 0.1804],
        [0.6413, 0.247],
        [0.6659, 0.3137],
        [0.6905, 0.3803],
        [0.7151, 0.447],
        [0.7397, 0.5136],
        [0.7642, 0.5803],
        [0.7888, 0.647],
        [0.8086, 0.7149],
        [0.7939, 0.7205],
        [0.752, 0.6631],
        [0.7101, 0.6057],
        [0.6683, 0.5483],
        [0.6202, 0.4965],
        [0.5678, 0.4486],
        [0.5153, 0.4006],
        [0.4629, 0.3527],
        [0.407, 0.3094],
        [0.3459, 0.2733],
        [0.2847, 0.2371],
        [0.2236, 0.2009],
        [0.1625, 0.1647],
        [0.0981, 0.1354],
        [0.0316, 0.1104],
        [-0.0349, 0.0854],
        [-0.0927, 0.0607],
        [-0.0235, 0.0476],
        [0.0475, 0.0468],
        [0.1186, 0.0458],
        [0.1896, 0.0449],
        [0.2606, 0.0441],
      ],
      full: [
        [0.0781, -0.7475],
        [0.1589, -0.7473],
        [0.2397, -0.7472],
        [0.2689, -0.725],
        [0.2982, -0.7028],
        [0.3212, -0.6388],
        [0.3442, -0.5749],
        [0.3672, -0.511],
        [0.3902, -0.4471],
        [0.4132, -0.3831],
        [0.4362, -0.3192],
        [0.4595, -0.2841],
        [0.4899, -0.2725],
        [0.5619, -0.2725],
        [0.6338, -0.2725],
        [0.7057, -0.2725],
        [0.7776, -0.2725],
        [0.8495, -0.2725],
        [0.9214, -0.2725],
        [0.9933, -0.2725],
        [1.0652, -0.2725],
        [1.091, -0.2654],
        [1.1167, -0.2584],
        [1.1377, -0.2397],
        [1.1588, -0.221],
        [1.1816, -0.1573],
        [1.2044, -0.0935],
        [1.2272, -0.0298],
        [1.25, 0.0339],
        [1.2149, 0.0398],
        [1.1798, 0.0456],
        [1.11, 0.0453],
        [1.0401, 0.045],
        [0.9702, 0.0447],
        [0.9004, 0.0444],
        [0.8305, 0.0441],
        [0.7606, 0.0438],
        [0.6908, 0.0436],
        [0.6209, 0.0433],
        [0.5905, 0.062],
        [0.5952, 0.0982],
        [0.5999, 0.1345],
        [0.6253, 0.2035],
        [0.6507, 0.2725],
        [0.6762, 0.3414],
        [0.7016, 0.4104],
        [0.727, 0.4794],
        [0.7525, 0.5484],
        [0.7779, 0.6174],
        [0.8033, 0.6864],
        [0.8092, 0.718],
        [0.815, 0.7495],
        [0.7741, 0.6934],
        [0.7332, 0.6373],
        [0.6922, 0.5812],
        [0.6513, 0.525],
        [0.5964, 0.4747],
        [0.5414, 0.4245],
        [0.4864, 0.3742],
        [0.4315, 0.3239],
        [0.373, 0.2893],
        [0.3145, 0.2547],
        [0.2561, 0.2201],
        [0.1976, 0.1855],
        [0.1391, 0.1508],
        [0.0801, 0.1286],
        [0.021, 0.1064],
        [-0.038, 0.0842],
        [-0.0971, 0.062],
        [-0.0503, 0.0479],
        [0.0202, 0.0471],
        [0.0906, 0.0462],
        [0.1611, 0.0453],
        [0.2315, 0.0444],
        [0.302, 0.0436],
        [0.3724, 0.0427],
        [0.4429, 0.0418],
        [0.5133, 0.0409],
        [0.525, 0.0105],
        [0.5057, -0.0438],
        [0.4864, -0.0982],
        [0.4671, -0.1526],
        [0.4478, -0.207],
        [0.428, -0.2339],
        [0.4081, -0.2608],
        [0.38, -0.2689],
        [0.352, -0.2771],
        [0.2752, -0.2777],
        [0.1984, -0.2783],
        [0.1216, -0.2789],
        [0.0448, -0.2795],
        [-0.032, -0.2801],
        [-0.1087, -0.2806],
        [-0.1855, -0.2812],
        [-0.2623, -0.2818],
        [-0.3391, -0.2824],
        [-0.4159, -0.283],
        [-0.4927, -0.2836],
        [-0.5695, -0.2841],
        [-0.6333, -0.3216],
        [-0.6971, -0.359],
        [-0.761, -0.3964],
        [-0.8248, -0.4338],
        [-0.8887, -0.4712],
        [-0.9525, -0.5087],
        [-1.0164, -0.5461],
        [-1.0802, -0.5835],
        [-1.1441, -0.6209],
        [-1.2079, -0.6583],
        [-1.2278, -0.6747],
        [-1.2477, -0.6911],
        [-1.25, -0.7215],
        [-1.2149, -0.7495],
        [-1.1341, -0.7494],
        [-1.0533, -0.7493],
        [-0.9725, -0.7491],
        [-0.8917, -0.749],
        [-0.8109, -0.7489],
        [-0.73, -0.7488],
        [-0.6492, -0.7486],
        [-0.5684, -0.7485],
        [-0.4876, -0.7484],
        [-0.4068, -0.7482],
        [-0.326, -0.7481],
        [-0.2452, -0.748],
        [-0.1644, -0.7478],
        [-0.0835, -0.7477],
        [-0.0027, -0.7476],
      ],
    },
    LOGO_K =
      (2 * R0 * Math.max(...SHAPES.squircle.map((p2) => p2[0])) * 2) / 3 / 2.5,
    logoPt = (p2) => [CE[0] + p2[0] * LOGO_K, CE[1] + p2[1] * LOGO_K],
    LOGO_HALF = {
      L: LOGO_MORPH.left.map(logoPt),
      R: LOGO_MORPH.right.map(logoPt),
    },
    polyD = (P2) =>
      "M" +
      P2.map((p2) => p2[0].toFixed(2) + " " + p2[1].toFixed(2)).join("L") +
      "Z",
    LOGO_FULL_D = polyD(LOGO_MORPH.full.map(logoPt));
  function smoothPath(P2) {
    const n2 = P2.length,
      f2 = (v2) => v2.toFixed(2);
    let d = `M${f2(P2[0][0])} ${f2(P2[0][1])}`;
    for (let i = 0; i < n2; i++) {
      const p0 = P2[(i - 1 + n2) % n2],
        p1 = P2[i],
        p2 = P2[(i + 1) % n2],
        p3 = P2[(i + 2) % n2];
      d += `C${f2(p1[0] + (p2[0] - p0[0]) / 6)} ${f2(p1[1] + (p2[1] - p0[1]) / 6)} ${f2(p2[0] - (p3[0] - p1[0]) / 6)} ${f2(p2[1] - (p3[1] - p1[1]) / 6)} ${f2(p2[0])} ${f2(p2[1])}`;
    }
    return d + "Z";
  }
  const BLOBS = {
      blue: {
        c: [71, 70],
        orbit: [
          [30, 11, 0],
          [12, 6.1, 1.3],
        ],
        rot: [22, 8.3, 0.4],
        sx: [0.16, 6.7, 0],
        sy: [0.13, 5.3, 1.7],
        tx: [6, 9.7, 0.8],
        ty: [7, 7.4, 2.1],
      },
      pink: {
        c: [52, 100],
        orbit: [
          [-34, 12.6, 0.9],
          [10, 5.7, 0],
        ],
        rot: [-26, 7.1, 1.1],
        sx: [0.15, 5.9, 2.2],
        sy: [0.17, 7.9, 0],
        tx: [7, 8.6, 0],
        ty: [6, 6.3, 1],
      },
      purple: {
        c: [117, 138],
        orbit: [
          [28, 9.4, 1.9],
          [14, 6.9, 0.5],
        ],
        rot: [30, 10.3, 0],
        sx: [0.14, 7.3, 1],
        sy: [0.15, 6.1, 2.6],
        tx: [6, 7.7, 1.5],
        ty: [7, 9.1, 0.3],
      },
    },
    LIGHTS = { light03: "pink", light02: "blue", light01: "purple" },
    wave = ([a, period, phase2], t2) => a * osc(t2, period, phase2),
    wave2 = (pairs, t2) => pairs.reduce((s, w2) => s + wave(w2, t2), 0);
  function blobTransform(b, t2, E2, gx, gy) {
    const th2 = wave2(b.orbit, t2) * E2,
      ph2 = wave(b.rot, t2) * E2,
      sx = 1 + wave(b.sx, t2) * E2,
      sy = 1 + wave(b.sy, t2) * E2,
      dx = wave(b.tx, t2) * E2 - gx * 0.35,
      dy = wave(b.ty, t2) * E2 - gy * 0.35;
    return {
      th: th2,
      str: `rotate(${th2} ${C2[0]} ${C2[1]}) translate(${dx} ${dy}) translate(${b.c[0]} ${b.c[1]}) rotate(${ph2}) scale(${sx} ${sy}) translate(${-b.c[0]} ${-b.c[1]})`,
    };
  }
  const rand = (a, b) => a + Math.random() * (b - a),
    RANGE = { x: 11, y: 7.5 },
    LOOKS = [
      [0, 0],
      [0, 0],
      [-1, 0],
      [1, 0],
      [-0.8, -0.8],
      [0.8, -0.8],
      [-0.6, 0.7],
      [0.6, 0.7],
      [0, -0.9],
      [0.3, 0.2],
    ],
    AUTO_SEQ = [
      ["idle", 4],
      ["wink", 2.8],
      ["happy", 3.6],
      ["idle", 2],
      ["thinking", 6.6],
      ["calm", 3.4],
      ["confused", 3.6],
      ["celebrate", 4.5],
      ["morph", 8],
    ],
    MORPH_SEQ = [
      ["circle", 1.6],
      ["hex", 1.6],
      ["tri", 1.6],
      ["cloud", 1.6],
      ["squircle", 1.6],
    ],
    MORPH_LEN = MORPH_SEQ.reduce((a, m2) => a + m2[1], 0),
    MORPH2_SEQ = [
      ["circle", 1.6],
      ["star", 1.6],
      ["heart", 1.6],
      ["flame", 1.6],
    ],
    MORPH2_LEN = MORPH2_SEQ.reduce((a, m2) => a + m2[1], 0),
    DOT_R = 7.5,
    DOT_GRAD = (() => {
      const k2 = 1.1666666666666667,
        X2 = (x2) => C2[0] + (x2 - 32) * k2,
        Y2 = (y2) => C2[1] + (y2 - 8) * k2;
      return {
        x1: X2(-20.5208),
        y1: Y2(-12.7829),
        x2: X2(64),
        y2: Y2(-15.1835),
        stops: [
          [0, "#F2617D"],
          [0.443036, "#8F51D6"],
          [1, "#0071FD"],
        ],
      };
    })(),
    BURST = {
      at: 0.5,
      dur: 0.9,
      peak: 0.33,
      scale0: 0.3,
      scaleMax: 1.15,
      boostMax: 0.64 / 0.6,
    },
    easeOut3 = (x2) => 1 - Math.pow(1 - x2, 3);
  function burstNow(ch2) {
    if (ch2.burstAt == null) return null;
    const q2 = (ch2.t - ch2.burstAt) / BURST.dur;
    if (q2 >= 1) return null;
    const up = q2 < BURST.peak,
      w2 = up
        ? easeOut3(q2 / BURST.peak)
        : easeInOut((q2 - BURST.peak) / (1 - BURST.peak));
    return {
      scale: up
        ? BURST.scale0 + (BURST.scaleMax - BURST.scale0) * w2
        : BURST.scaleMax + (1 - BURST.scaleMax) * w2,
      boost: up
        ? 1 + (BURST.boostMax - 1) * w2
        : BURST.boostMax + (1 - BURST.boostMax) * w2,
      op: Math.min(1, q2 / 0.12),
    };
  }
  const TH = {
      jump: 0.66,
      shrink: 0.2,
      merge: 4.5,
      back: 4.66,
      cycle: 6.6,
      sMid: DOT_R / R0,
    },
    easeInOut = (x2) =>
      x2 < 0.5 ? 4 * x2 * x2 * x2 : 1 - Math.pow(-2 * x2 + 2, 3) / 2;
  let baseShape = "circle";
  const shapeW = (key) =>
      Object.fromEntries(SHAPE_KEYS.map((k2) => [k2, k2 === key ? 1 : 0])),
    FAB = { nearPx: 200, sleepAfter: 60 },
    HOVER_MORPH = {
      delay: 1,
      steps: [
        ["hex", 1.4],
        ["tri", 1.4],
        ["cloud", 1.4],
        ["squircle", 2.6, !0],
        ["circle", 0],
      ],
    },
    FAB_LOOKS = [
      [-10, -7],
      [-12, -1],
      [-6, -9],
      [0, 0],
      [-11, 4],
      [0, 0],
      [-8, -4],
    ];
  let lastActiveAt = performance.now();
  function orbScreen(o2) {
    const rc2 = o2.host.getBoundingClientRect(),
      k2 = rc2.width / 200.564;
    return { x: rc2.left + C2[0] * k2, y: rc2.top + C2[1] * k2, r: R0 * k2 };
  }
  function target(ch2, u2, o2) {
    const T2 = {
        shape: shapeW(baseShape),
        sx: 1,
        sy: 1,
        rot: 0,
        x: 0,
        y: 0,
        wobble: 0.012,
        eyes: "pill",
        tiltL: 0,
        tiltR: 0,
        eyeDY: 0,
        eyeSize: 1,
        spread: 0,
        look: 1,
        flatEyes: !1,
        logo: 0,
        dots: 0,
        scale: 1,
        aura: 1,
        rings: 1,
        anchor: 0.75,
        orbOn: !0,
        midOn: !1,
        scaleDirect: null,
      },
      breathe = Math.sin((TAU * u2) / 2.6);
    switch (ch2.state) {
      case "idle":
        ((T2.sy = 1 + 0.02 * breathe), (T2.sx = 1 - 0.015 * breathe));
        break;
      case "happy": {
        const v2 = u2 % 2.2;
        ((T2.eyes = "happy"),
          (T2.eyeDY = -3),
          (T2.look = 0.25),
          (T2.eyeSize = 1.3),
          (T2.spread = 3.5),
          v2 < 0.28
            ? ((T2.sx = 1.04), (T2.sy = 0.96))
            : v2 < 0.56
              ? ((T2.sx = 0.98), (T2.sy = 1.03), (T2.y = -14))
              : v2 < 0.72 && ((T2.sx = 1.04), (T2.sy = 0.96)));
        break;
      }
      case "idleFab": {
        const f2 =
            ch2.fab ||
            (ch2.fab = {
              nextLook: ch2.t + 1.2,
              look: [0, 0],
              nextWink: ch2.t + rand(8, 12),
              winkUntil: 0,
            }),
          sleepy = (performance.now() - lastActiveAt) / 1e3 > FAB.sleepAfter;
        let near = !1,
          hover = !1,
          toPtr = [0, 0];
        if (pointer && o2) {
          const c = orbScreen(o2),
            dx = pointer[0] - c.x,
            dy = pointer[1] - c.y,
            d = Math.hypot(dx, dy) || 1;
          ((hover = d < c.r), (near = d < FAB.nearPx));
          const k2 = Math.min(1, d / 150);
          toPtr = [(dx / d) * k2 * RANGE.x, (dy / d) * k2 * RANGE.y];
        }
        const breath = sleepy ? 6 : 4;
        if (
          ((T2.sy =
            1 + (sleepy ? 0.025 : 0.015) * Math.sin((TAU * u2) / breath)),
          (T2.sx = 2 - T2.sy),
          (T2.auraMul =
            1 +
            (sleepy ? 0.06 : 0.1) *
              (0.5 - 0.5 * Math.cos((TAU * u2) / breath))),
          (T2.auraBoost = sleepy ? 0.8 : 1),
          sleepy)
        )
          ((T2.eyes = "calm"),
            (T2.look = 0),
            (T2.noBlink = !0),
            (T2.eyeDY = 1.5));
        else if (hover) {
          (f2.wasHover || ((f2.hoverAt = ch2.t), (f2.hmIdx = -1)),
            (!f2.wasHover || (!ch2.hoverMorph && ch2.t >= f2.nextHoverWink)) &&
              ((f2.hoverWinkUntil = ch2.t + 1), (f2.nextHoverWink = ch2.t + 5)),
            (T2.scale = ch2.hoverScale ?? 1.05),
            (T2.auraBoost = 1.3),
            (T2.gaze = [0, 0]),
            ch2.t < f2.hoverWinkUntil &&
              ((T2.eyes = { L: "pill", R: "happy" }),
              (T2.boost = { L: 1.1, R: 1.15 }),
              (T2.rot = 5),
              (T2.eyeDY = -1),
              (T2.noBlink = !0)));
          let hm = ch2.hoverMorph ? ch2.t - f2.hoverAt - HOVER_MORPH.delay : -1;
          if (hm >= 0) {
            const S3 = HOVER_MORPH.steps;
            let k2 = 0;
            for (; k2 < S3.length - 1 && hm >= S3[k2][1]; )
              ((hm -= S3[k2][1]), k2++);
            ((T2.shape = shapeW(S3[k2][0])),
              k2 < S3.length - 1 && (T2.wobble = 0.014),
              hm < 0.16 && ((T2.sx = 1.12), (T2.sy = 0.86)),
              S3[k2][2] &&
                ((T2.logo = hm > 0.2 ? 1 : 0),
                (T2.look = 0),
                (T2.noBlink = !0),
                (T2.wobble = 0)),
              k2 !== f2.hmIdx &&
                ((f2.hmIdx = k2), ch2.blinks.push(ch2.t + 0.05)));
          }
        } else if (near) ((T2.gaze = toPtr), (T2.auraBoost = 1.25));
        else {
          const looks = ch2.lookSet || FAB_LOOKS;
          (ch2.t >= f2.nextLook &&
            ((f2.look = looks[Math.floor(Math.random() * looks.length)]),
            (f2.nextLook = ch2.t + rand(2.2, 4.2))),
            ch2.t >= f2.nextWink &&
              ((f2.winkUntil = ch2.t + 1.1),
              (f2.nextWink = ch2.t + rand(18, 30))),
            ch2.t < f2.winkUntil
              ? ((T2.eyes = { L: "pill", R: "happy" }),
                (T2.boost = { L: 1.1, R: 1.15 }),
                (T2.gaze = [0, 0]),
                (T2.rot = 5),
                (T2.noBlink = !0))
              : (T2.gaze = f2.look));
        }
        ((f2.wasHover = hover && !sleepy),
          (ch2.fabMode = sleepy
            ? "sleep"
            : hover
              ? "hover"
              : near
                ? "near"
                : "idle"));
        break;
      }
      case "logo":
        ((T2.shape = shapeW("squircle")),
          (T2.look = 0),
          (T2.noBlink = !0),
          (T2.wobble = 0),
          (T2.logo = u2 > 0.2 ? 1 : 0));
        break;
      case "exit": {
        ((T2.eyes = "none"),
          (T2.look = 0),
          (T2.aura = 0),
          (T2.rings = 0),
          (T2.scaleDirect = 1 - easeInOut(Math.min(1, u2 / 0.3))));
        break;
      }
      case "enter": {
        ((T2.look = 0),
          u2 < 0.6 && (T2.eyes = "none"),
          u2 < BURST.at
            ? (T2.aura = 0)
            : ch2.burstAt == null &&
              ((ch2.burstAt = ch2.t), (ch2.aura.v = 1), (ch2.aura.vel = 0)),
          u2 < 0.12
            ? ((T2.rings = 0), (T2.y = 14), (T2.sx = 1.1), (T2.sy = 0.9))
            : u2 < 0.42
              ? ((T2.y = -26), (T2.sx = 0.93), (T2.sy = 1.08))
              : u2 < 0.6 && ((T2.sx = 1.08), (T2.sy = 0.92)));
        break;
      }
      case "look": {
        const G2 = [
          [0.15, [0, 0]],
          [0.95, [-11, 17]],
          [1.8, [9.3, 17]],
          [1 / 0, [0, 0]],
        ];
        ((T2.gaze = G2.find((g) => u2 < g[0])[1]),
          (T2.flatEyes = !0),
          (T2.noBlink = !0),
          u2 >= 1.8 &&
            !ch2.lookBlink &&
            ((ch2.lookBlink = !0), blink(ch2, !1)));
        break;
      }
      case "wink": {
        const v2 = u2 % 2.8;
        ((T2.look = 0),
          (T2.noBlink = !0),
          (T2.spread = 2.5),
          (T2.wobble = 0),
          v2 >= 0.45 &&
            v2 < 1.6 &&
            ((T2.eyes = { L: "pill", R: "happy" }),
            (T2.boost = { L: 1.1, R: 1.15 }),
            (T2.rot = 7),
            (T2.eyeDY = -1.5),
            v2 >= 0.6 && v2 < 0.8 && (T2.y = -5)));
        break;
      }
      case "celebrate": {
        const v2 = u2 % 1.3;
        ((T2.eyes = "star"),
          (T2.look = 0),
          (T2.eyeDY = -2),
          (T2.spread = 3.5),
          (T2.noBlink = !0),
          (T2.tiltL = -15),
          (T2.tiltR = 15),
          (T2.eyeSize = u2 < 0.32 ? 1.64 : 1.42),
          v2 < 0.18
            ? ((T2.sx = 1.03), (T2.sy = 0.97))
            : v2 < 0.5 && ((T2.y = -7), (T2.sx = 0.99), (T2.sy = 1.02)));
        break;
      }
      case "calm":
        ((T2.eyes = "calm"),
          (T2.eyeDY = 1.5),
          (T2.look = 0),
          (T2.rot = 3.5 * Math.sin((TAU * u2) / 3.4)),
          (T2.sy = 1 + 0.03 * Math.sin((TAU * u2) / 1.7)),
          (T2.sx = 1 - 0.02 * Math.sin((TAU * u2) / 1.7)),
          (T2.wobble = 0.016));
        break;
      case "confused":
        ((T2.eyes = "cross"),
          (T2.rot = -7 + 2.5 * Math.sin((TAU * u2) / 2.3)),
          (T2.wobble = 0),
          (T2.look = 0.35),
          u2 % 3 < 0.4 && (T2.x = 1.6 * Math.sin(TAU * u2 * 7)));
        break;
      case "thinking": {
        const v2 = ch2.thinkHold
            ? Math.min(u2 + TH.jump, TH.merge - 0.01)
            : u2 % TH.cycle,
          s1 = TH.jump + TH.shrink;
        if (v2 < TH.jump) {
          ((T2.look = 0),
            v2 < 0.16
              ? ((T2.sx = 1.08), (T2.sy = 0.92))
              : v2 < 0.38
                ? ((T2.y = -24), (T2.sx = 0.95), (T2.sy = 1.06))
                : v2 < 0.56 && ((T2.sx = 1.08), (T2.sy = 0.92)));
          break;
        }
        ((T2.anchor = 0),
          v2 < TH.back &&
            ((T2.eyes = "none"), (T2.look = 0), (T2.aura = 0), (T2.rings = 0)),
          v2 < s1
            ? (T2.scaleDirect =
                1 + (TH.sMid - 1) * easeInOut((v2 - TH.jump) / TH.shrink))
            : v2 < TH.back &&
              ((T2.orbOn = !1),
              (T2.midOn = !0),
              (T2.dots = v2 < TH.merge ? 1 : 0),
              (T2.scaleDirect = TH.sMid)));
        break;
      }
      case "morph":
      case "morph2": {
        const SEQ = ch2.state === "morph2" ? MORPH2_SEQ : MORPH_SEQ,
          LEN = ch2.state === "morph2" ? MORPH2_LEN : MORPH_LEN;
        let w2 = u2 % LEN,
          j = 0;
        for (; w2 >= SEQ[j][1]; ) ((w2 -= SEQ[j][1]), j++);
        const i = Math.floor(u2 / LEN) * SEQ.length + j,
          key = SEQ[j][0];
        ((T2.shape = shapeW(key)),
          w2 < 0.16 && ((T2.sx = 1.12), (T2.sy = 0.86)),
          i !== ch2.morphIdx &&
            ((ch2.morphIdx = i), ch2.blinks.push(ch2.t + 0.05)),
          (T2.wobble = 0.014));
        break;
      }
    }
    return T2;
  }
  const S2 = (v2) => ({ v: v2, vel: 0 });
  function newChar(state) {
    return {
      state,
      u: 0,
      t: 0,
      auto: !1,
      autoIdx: 0,
      autoT: 0,
      morphIdx: -1,
      sx: S2(1),
      sy: S2(1),
      rot: S2(0),
      x: S2(0),
      y: S2(0),
      scale: S2(1),
      dots: S2(0),
      dotTint: S2(0),
      aura: S2(1),
      rings: S2(1),
      wob: S2(0),
      anc: S2(0.75),
      orbOn: !0,
      midOn: !1,
      shape: Object.fromEntries(
        SHAPE_KEYS.map((k2) => [k2, S2(k2 === "circle" ? 1 : 0)]),
      ),
      eye: { L: { kind: "pill", s: S2(1) }, R: { kind: "pill", s: S2(1) } },
      boostL: S2(1),
      boostR: S2(1),
      spread: S2(0),
      logoMix: S2(0),
      tiltL: S2(0),
      tiltR: S2(0),
      eyeDY: S2(0),
      eyeSize: S2(1),
      gx: S2(0),
      gy: S2(0),
      tx: 0,
      ty: 0,
      blinks: [],
      roll: null,
      nextLook: 1.4,
      nextBlink: 2.6,
      nextRoll: 7.5,
      follow: !1,
    };
  }
  function forceState(ch2, s) {
    ((ch2.state = s), (ch2.u = 0), (ch2.morphIdx = -1), (ch2.lookBlink = !1));
  }
  function setState(ch2, s) {
    ch2.state !== s && forceState(ch2, s);
  }
  const SCENARIOS = {
    appear: {
      name: "Olly xuất hiện",
      steps: [
        {
          state: "enter",
          dur: 1.15,
          init: (ch2) => {
            ((ch2.scale.v = 0),
              (ch2.scale.vel = 0),
              (ch2.aura.v = 0),
              (ch2.rings.v = 0),
              (ch2.y.v = 14),
              (ch2.y.vel = 0),
              (ch2.burstAt = null));
            for (const e of [ch2.eye.L, ch2.eye.R])
              ((e.kind = "none"), (e.s.v = 0), (e.s.vel = 0));
          },
        },
        { state: "wink", dur: 1.85 },
        { state: "look", dur: 2.6 },
        { state: "idle" },
      ],
    },
    morph: {
      name: "Olly biến hình",
      rest: 2.6,
      steps: [{ state: "morph", dur: 7.4 }, { state: "logo" }],
    },
    idleFab: {
      name: "Idle 1 (float button)",
      steps: [
        {
          state: "idleFab",
          init: (ch2) => {
            ch2.hoverMorph = !1;
          },
        },
      ],
    },
    lookOnly: {
      name: "Nhìn quanh",
      rest: 0.8,
      steps: [{ state: "look", dur: 2.6 }, { state: "idle" }],
    },
    mobileIdle: {
      name: "Icon mobile",
      steps: [
        { state: "look", dur: 2.6 },
        { state: "wink", dur: 1.85 },
        { state: "idle" },
      ],
    },
    idleFab2: {
      name: "Idle 2 (float button)",
      steps: [
        {
          state: "idleFab",
          init: (ch2) => {
            ch2.hoverMorph = !0;
          },
        },
      ],
    },
    morph2: {
      name: "Biến hình 2",
      steps: [{ state: "morph2", dur: 5.8, u0: 1 }, { state: "idle" }],
    },
  };
  function startScenario(ch2, key, wait = !1) {
    ((ch2.auto = !1), (ch2.scn = { key, i: -1, t: 0, wait }), nextStep(ch2));
  }
  let scnLoop = !1;
  const LOOP_REST = 1.4,
    LOOP_EXIT = 0.38;
  function nextStep(ch2) {
    const st = SCENARIOS[ch2.scn.key].steps[++ch2.scn.i];
    if (!st) {
      ch2.scn = null;
      return;
    }
    (forceState(ch2, st.state),
      (ch2.u = st.u0 || 0),
      (ch2.scn.t = 0),
      (ch2.scn.tail = null),
      st.init && st.init(ch2),
      st.dur ||
        ((ch2.loop ?? scnLoop) ? (ch2.scn.tail = "rest") : (ch2.scn = null)));
  }
  const spring = (s, target2, k2, z2, dt) => {
    const c = 2 * Math.sqrt(k2) * z2;
    ((s.vel += (k2 * (target2 - s.v) - c * s.vel) * dt), (s.v += s.vel * dt));
  };
  function blink(ch2, double = Math.random() < 0.25) {
    (ch2.blinks.push(ch2.t), double && ch2.blinks.push(ch2.t + 0.26));
  }
  function startRoll(ch2) {
    ch2.roll = { start: ch2.t, dur: 1.5, dir: Math.random() < 0.5 ? 1 : -1 };
  }
  function blinkAmount(ch2) {
    let v2 = 0;
    ch2.blinks = ch2.blinks.filter((s) => ch2.t - s < 0.3);
    for (const s of ch2.blinks) {
      const p2 = (ch2.t - s) / 0.2;
      p2 >= 0 && p2 <= 1 && (v2 = Math.max(v2, Math.sin(Math.PI * p2)));
    }
    return v2;
  }
  const smooth = (e0, e1, x2) => {
    const k2 = Math.min(1, Math.max(0, (x2 - e0) / (e1 - e0)));
    return k2 * k2 * (3 - 2 * k2);
  };
  function stepChar(ch2, o2, dt) {
    if (
      ((ch2.t += dt),
      (ch2.u += dt),
      ch2.auto &&
        ((ch2.autoT += dt),
        ch2.autoT >= AUTO_SEQ[ch2.autoIdx][1] &&
          ((ch2.autoT = 0),
          (ch2.autoIdx = (ch2.autoIdx + 1) % AUTO_SEQ.length),
          setState(ch2, AUTO_SEQ[ch2.autoIdx][0]))),
      ch2.scn)
    ) {
      const st = SCENARIOS[ch2.scn.key].steps[ch2.scn.i];
      ch2.scn.wait
        ? ((ch2.u = st.u0 || 0), st.init && st.init(ch2))
        : ((ch2.scn.t += dt),
          ch2.scn.tail === "rest"
            ? (ch2.loop ?? scnLoop)
              ? ch2.scn.t >= (SCENARIOS[ch2.scn.key].rest || LOOP_REST) &&
                (SCENARIOS[ch2.scn.key].steps[0].state === "enter"
                  ? ((ch2.scn.tail = "exit"),
                    (ch2.scn.t = 0),
                    forceState(ch2, "exit"))
                  : ((ch2.scn.i = -1), nextStep(ch2)))
              : (ch2.scn = null)
            : ch2.scn.tail === "exit"
              ? ch2.scn.t >= LOOP_EXIT && ((ch2.scn.i = -1), nextStep(ch2))
              : ch2.scn.t >= st.dur && nextStep(ch2));
    }
    const T2 = target(ch2, ch2.u, o2);
    (spring(ch2.sx, T2.sx, 230, 0.42, dt),
      spring(ch2.sy, T2.sy, 230, 0.42, dt),
      spring(ch2.rot, T2.rot, 120, 0.5, dt),
      spring(ch2.x, T2.x, 300, 0.5, dt),
      spring(ch2.y, T2.y, 160, 0.55, dt),
      T2.scaleDirect !== null
        ? ((ch2.scale.v = T2.scaleDirect), (ch2.scale.vel = 0))
        : spring(ch2.scale, T2.scale, 170, 0.5, dt),
      (ch2.orbOn = T2.orbOn),
      (ch2.midOn = T2.midOn),
      spring(ch2.anc, T2.anchor, 120, 1, dt),
      spring(ch2.dots, T2.dots, T2.dots ? 200 : 600, T2.dots ? 0.55 : 1, dt),
      spring(
        ch2.dotTint || (ch2.dotTint = S2(0)),
        ch2.midOn ? 1 : 0,
        400,
        1,
        dt,
      ),
      spring(ch2.aura, T2.aura, T2.aura ? 90 : 900, T2.aura ? 0.8 : 1, dt),
      (ch2.auraMul = T2.auraMul || 1),
      spring(
        ch2.auraBoost || (ch2.auraBoost = S2(1)),
        T2.auraBoost || 1,
        60,
        1,
        dt,
      ),
      ch2.ringBeat &&
        spring(
          ch2.beatAmp || (ch2.beatAmp = S2(1)),
          ch2.fabMode === "hover" ? 0 : 1,
          60,
          1,
          dt,
        ),
      spring(ch2.rings, T2.rings, T2.rings ? 120 : 900, T2.rings ? 0.9 : 1, dt),
      spring(ch2.wob, T2.wobble, 60, 1, dt));
    for (const k2 of SHAPE_KEYS)
      spring(ch2.shape[k2], T2.shape[k2], 200, 0.55, dt);
    for (const side of ["L", "R"]) {
      const want = typeof T2.eyes == "string" ? T2.eyes : T2.eyes[side],
        e = ch2.eye[side];
      let tgt = want === "none" ? 0 : 1;
      (want !== e.kind && ((tgt = 0), e.s.v < 0.2 && (e.kind = want)),
        spring(e.s, tgt, tgt ? 260 : 600, tgt ? 0.45 : 1, dt),
        spring(
          ch2["boost" + side],
          T2.boost ? T2.boost[side] : 1,
          220,
          0.5,
          dt,
        ));
    }
    const pillEyes = ch2.eye.L.kind === "pill" && ch2.eye.R.kind === "pill";
    if (
      ((ch2.flatEyes = T2.flatEyes),
      spring(ch2.tiltL, T2.tiltL, 200, 0.5, dt),
      spring(ch2.tiltR, T2.tiltR, 200, 0.5, dt),
      !T2.logo && ch2.logoMix.v > 0.002)
    ) {
      ((ch2.logoMix.v = 0), (ch2.logoMix.vel = 0), (ch2.logoOut = 1));
      for (const e of [ch2.eye.L, ch2.eye.R]) ((e.s.v = 0), (e.s.vel = 0));
    } else spring(ch2.logoMix, T2.logo, 180, 1, dt);
    if (
      ((ch2.logoOut = Math.max(0, (ch2.logoOut || 0) - dt / 0.3)),
      spring(ch2.eyeDY, T2.eyeDY, 200, 0.6, dt),
      spring(ch2.eyeSize, T2.eyeSize, 200, 0.6, dt),
      spring(ch2.spread, T2.spread, 200, 0.7, dt),
      T2.gaze)
    )
      ((ch2.roll = null), (ch2.tx = T2.gaze[0]), (ch2.ty = T2.gaze[1]));
    else if (ch2.roll) {
      const p2 = (ch2.t - ch2.roll.start) / ch2.roll.dur;
      if (p2 >= 1)
        ((ch2.roll = null),
          (ch2.tx = ch2.ty = 0),
          (ch2.nextLook = ch2.t + 1.2));
      else {
        const a =
            -Math.PI / 2 +
            ch2.roll.dir *
              TAU *
              (p2 < 0.5 ? 2 * p2 * p2 : 1 - Math.pow(-2 * p2 + 2, 2) / 2),
          r2 = smooth(0, 0.15, p2) * (1 - smooth(0.85, 1, p2));
        ((ch2.tx = Math.cos(a) * RANGE.x * r2),
          (ch2.ty = Math.sin(a) * RANGE.y * r2));
      }
    } else if (ch2.follow && pointer) {
      const rc2 = o2.host.getBoundingClientRect(),
        cx = rc2.left + rc2.width * (C2[0] / 200.564),
        cy = rc2.top + rc2.height * (C2[1] / 189.007),
        dx = pointer[0] - cx,
        dy = pointer[1] - cy,
        d = Math.hypot(dx, dy) || 1,
        k2 = Math.min(1, d / 260) * Math.max(T2.look, 0.25);
      ((ch2.tx = (dx / d) * k2 * RANGE.x), (ch2.ty = (dy / d) * k2 * RANGE.y));
    } else if (ch2.t >= ch2.nextRoll && T2.look === 1 && pillEyes)
      (startRoll(ch2), (ch2.nextRoll = ch2.t + rand(8, 13)));
    else if (ch2.t >= ch2.nextLook) {
      const [lx, ly] = LOOKS[Math.floor(Math.random() * LOOKS.length)];
      ((ch2.tx = lx * RANGE.x * T2.look),
        (ch2.ty = ly * RANGE.y * T2.look),
        (ch2.nextLook = ch2.t + rand(1.1, 2.8)),
        Math.random() < 0.3 && blink(ch2, !1));
    }
    (!T2.look &&
      !T2.gaze &&
      !ch2.roll &&
      !ch2.follow &&
      ((ch2.tx = 0), (ch2.ty = 0)),
      ch2.t >= ch2.nextBlink &&
        (pillEyes && !T2.noBlink && blink(ch2),
        (ch2.nextBlink = ch2.t + rand(2.6, 5.5))));
    const kk2 = ch2.roll ? 320 : 190;
    (spring(ch2.gx, ch2.tx, kk2, ch2.roll ? 0.95 : 0.72, dt),
      spring(ch2.gy, ch2.ty, kk2, ch2.roll ? 0.95 : 0.72, dt));
  }
  function renderChar(ch2, o2, tc3) {
    const gx = ch2.gx.v,
      gy = ch2.gy.v,
      sx = ch2.sx.v,
      sy = ch2.sy.v,
      sc2 = Math.max(0, ch2.scale.v),
      anchor = R0 * (1 - sy) * ch2.anc.v;
    let wsum = 0;
    for (const k2 of SHAPE_KEYS) wsum += ch2.shape[k2].v;
    wsum = wsum || 1;
    const wob = ch2.wob.v,
      tt = ch2.t,
      P2 = new Array(N2),
      PM = new Array(N2);
    for (let i = 0; i < N2; i++) {
      let ux = 0,
        uy = 0;
      for (const k2 of SHAPE_KEYS) {
        const w2 = ch2.shape[k2].v / wsum;
        ((ux += SHAPES[k2][i][0] * w2), (uy += SHAPES[k2][i][1] * w2));
      }
      const th2 = ANG[i],
        g =
          1 +
          wob *
            (0.6 * Math.sin(2 * th2 + 1.7 * tt) +
              0.4 * Math.sin(3 * th2 - 2.3 * tt + 1) +
              0.25 * Math.sin(5 * th2 + 3.1 * tt + 2)),
        dx = ux * g * sx * R0,
        dy = uy * g * sy * R0;
      ((P2[i] = [C2[0] + dx * sc2, C2[1] + (dy + anchor) * sc2]),
        (PM[i] = [
          CE[0] + dx * sc2 * 1.067,
          CE[1] + dy * sc2 * 1.067 + anchor,
        ]));
    }
    const shapeD = smoothPath(P2),
      cl01 = (v2) => Math.min(1, Math.max(0, v2)),
      logoVis = Math.max(cl01(ch2.logoMix.v), ch2.logoOut || 0),
      hlOp = ((1 - cl01(ch2.shape.cloud.v / wsum)) * (1 - logoVis)).toFixed(3);
    (o2._hlOp !== hlOp &&
      ((o2._hlOp = hlOp), o2.topLight.setAttribute("opacity", hlOp)),
      o2.clipShape.setAttribute(
        "d",
        ch2.orbOn && sc2 > 0.01 ? shapeD : "M0 0Z",
      ));
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9;
    if (ch2.orbOn && sc2 > 0.01)
      for (const p2 of P2)
        (p2[0] < x0 && (x0 = p2[0]),
          p2[0] > x1 && (x1 = p2[0]),
          p2[1] < y0 && (y0 = p2[1]),
          p2[1] > y1 && (y1 = p2[1]));
    if (
      ((ch2.midOn || ch2.dots.v > 0.01) &&
        ((x0 = Math.min(x0, C2[0] - 50)),
        (x1 = Math.max(x1, C2[0] + 50)),
        (y0 = Math.min(y0, C2[1] - 16)),
        (y1 = Math.max(y1, C2[1] + 16))),
      x1 > x0)
    ) {
      const box2 = [
        Math.floor(x0 / 2) * 2 - 2,
        Math.floor(y0 / 2) * 2 - 6,
        Math.ceil((x1 - x0) / 2) * 2 + 6,
        Math.ceil((y1 - y0) / 2) * 2 + 12,
      ].join(" ");
      if (o2._iiBox !== box2) {
        o2._iiBox = box2;
        const [bx, by, bw, bh2] = box2.split(" ");
        (o2.iiFilter.setAttribute("x", bx),
          o2.iiFilter.setAttribute("y", by),
          o2.iiFilter.setAttribute("width", bw),
          o2.iiFilter.setAttribute("height", bh2));
      }
    }
    o2.eyeMask.setAttribute("d", smoothPath(PM));
    const ring = 1 + 0.02 * osc(ch2.t, 4.2, 0.6),
      rv = Math.max(0, Math.min(1, ch2.rings.v));
    if ((o2.rings.setAttribute("opacity", rv.toFixed(3)), rv > 0.01)) {
      let hb2 = 0;
      if (ch2.ringBeat) {
        const P3 = ch2.fabMode === "sleep" ? 2.4 : 1.73;
        hb2 =
          (0.5 - 0.5 * Math.cos((TAU * (ch2.t % P3)) / P3)) *
          (ch2.beatAmp ? ch2.beatAmp.v : 1);
      }
      const d1 = (RING1 + 2 * hb2) * sc2,
        d2 = (RING2 + 61 * (ring - 1) + 3.5 * hb2) * sc2;
      (ch2.ringBeat &&
        (o2.ck1.setAttribute(
          "stroke-opacity",
          (0.3 * (1 + 0.25 * hb2)).toFixed(3),
        ),
        o2.ck2.setAttribute(
          "stroke-opacity",
          (0.1 * (1 + 0.25 * hb2)).toFixed(3),
        )),
        o2.ck1.setAttribute("d", shapeD),
        o2.ck1.setAttribute("stroke-width", (2 * d1).toFixed(2)),
        o2.ck2.setAttribute("d", shapeD),
        o2.ck2.setAttribute("stroke-width", (2 * d2).toFixed(2)));
      const w2 = [d1, Math.max(0, d1 - 1), d2, Math.max(0, d2 - 1)];
      o2.ringLines.forEach((el2, k2) => {
        (el2.setAttribute("d", shapeD),
          el2.setAttribute("stroke-width", (2 * w2[k2]).toFixed(2)));
      });
    }
    const dv = Math.max(0, ch2.dots.v),
      dvc = Math.min(1, dv),
      shrinkP = Math.min(1, Math.max(0, (1 - sc2) / (1 - TH.sMid))),
      iiK = (1 - 0.85 * (ch2.midOn ? 1 : shrinkP)).toFixed(2);
    if (o2._iiK !== iiK) {
      o2._iiK = iiK;
      for (const m2 of o2.iiMats)
        m2.setAttribute(
          "values",
          `0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 ${(m2.dataset.ii * iiK).toFixed(3)} 0`,
        );
    }
    if (o2.iiImg) {
      const cw = ch2.shape.circle.v / wsum,
        useImg = !!o2.baked && (o2.forceIi || (!ch2.midOn && cw > 0.97));
      (useImg !== o2._iiImgOn &&
        ((o2._iiImgOn = useImg),
        (o2.iiImg.style.display = useImg ? "" : "none"),
        useImg
          ? o2.iiG.removeAttribute("filter")
          : o2.iiG.setAttribute("filter", o2.iiG.dataset.f)),
        useImg &&
          (o2.iiImg.setAttribute(
            "transform",
            `translate(${C2[0]} ${(C2[1] + anchor * sc2).toFixed(2)}) scale(${(sx * sc2).toFixed(4)} ${(sy * sc2).toFixed(4)}) translate(${-95.0965} ${-100.555})`,
          ),
          o2.iiImg.setAttribute(
            "opacity",
            o2.forceIi && !ch2.midOn
              ? (iiK * Math.min(1, Math.max(0, (cw - 0.6) / 0.35))).toFixed(3)
              : iiK,
          )));
    }
    for (let i = 0; i < 3; i++) {
      const r2 = o2.dots[i],
        pres = i === 1 ? (ch2.midOn ? 1 : 0) : ch2.midOn ? dv : 0,
        t2 = o2.tints && o2.tints[i];
      if (pres < 0.01) {
        (r2.setAttribute("r", 0), t2 && t2.setAttribute("r", 0));
        continue;
      }
      const pulse = 1 + 0.3 * Math.sin((TAU * ch2.u) / 1.1 - i * 1.1) * dvc,
        cx = (C2[0] + (i - 1) * 28 * dv).toFixed(2),
        rr = (DOT_R * Math.min(1, pres) * pulse).toFixed(2);
      (r2.setAttribute("cx", cx),
        r2.setAttribute("cy", C2[1]),
        r2.setAttribute("r", rr),
        t2 &&
          (t2.setAttribute("cx", cx),
          t2.setAttribute("cy", C2[1]),
          t2.setAttribute("r", rr)));
    }
    if (o2.dotTint) {
      const tv = Math.max(
        0,
        Math.min(1, ch2.dotTint ? ch2.dotTint.v : 0),
      ).toFixed(3);
      o2._tint !== tv &&
        ((o2._tint = tv), o2.dotTint.setAttribute("opacity", tv));
    }
    o2.body.setAttribute(
      "transform",
      `translate(${ch2.x.v} ${ch2.y.v}) rotate(${ch2.rot.v} ${C2[0]} ${C2[1] + R0})`,
    );
    const av = ch2.aura.v,
      bst = burstNow(ch2),
      avc = Math.max(0, Math.min(1, av)) * (bst ? bst.op : 1);
    ((o2.aura.style.display = avc < 0.01 ? "none" : ""),
      o2.aura.setAttribute(
        "transform",
        `translate(${C2[0]} ${C2[1]}) scale(${(0.6 + 0.4 * av) * (1 + 0.012 * osc(ch2.t, 4.2)) * (bst ? bst.scale : 1) * (ch2.auraMul || 1) * (o2.auraK || 1)}) translate(${-95.0965} ${-100.555})`,
      ),
      o2.aura.setAttribute("opacity", avc.toFixed(3)));
    const boost = (bst ? bst.boost : 1) * (ch2.auraBoost ? ch2.auraBoost.v : 1),
      bk2 = boost.toFixed(3);
    if (o2._boost !== bk2) {
      o2._boost = bk2;
      for (const l2 of ["light01", "light02", "light03"])
        o2[l2].firstElementChild.setAttribute(
          "opacity",
          Math.min(1, 0.6 * boost).toFixed(3),
        );
      o2.backdrop.setAttribute(
        "opacity",
        Math.min(1, (cfg.backdrop.op / 100) * boost).toFixed(3),
      );
    }
    for (const k2 in BLOBS) {
      const tr = blobTransform(BLOBS[k2], tc3, energy, gx, gy);
      (o2[k2].setAttribute("transform", tr.str),
        o2.bd[k2].setAttribute(
          "transform",
          `rotate(${tr.th * 0.8} ${C2[0]} ${C2[1]})`,
        ),
        (o2["_th" + k2] = tr.th));
    }
    for (const l2 in LIGHTS) {
      const th2 = o2["_th" + LIGHTS[l2]] * 0.8,
        s = 1 + 0.08 * osc(tc3, 5.1 + l2.length * 0.3, 1) * energy;
      (o2[l2].setAttribute(
        "transform",
        `rotate(${th2} ${C2[0]} ${C2[1]}) translate(${C2[0]} ${C2[1]}) scale(${s}) translate(${-95.0965} ${-100.555})`,
      ),
        o2[l2].setAttribute(
          "opacity",
          (
            1 +
            0.25 *
              osc(tc3, 3.7 + l2.charCodeAt(6) * 0.01, 1.4) *
              Math.min(1, energy)
          ).toFixed(3),
        ));
    }
    o2.sheen.setAttribute("opacity", (0.3 + 0.12 * osc(ch2.t, 3.3)).toFixed(3));
    const lm = Math.min(1, Math.max(0, ch2.logoMix.v));
    if (lm > 0.002)
      if (lm > 0.995)
        (o2.logoA.setAttribute("d", LOGO_FULL_D),
          o2.logoB.setAttribute("d", "M0 0Z"));
      else {
        const k2 = lm * lm * (3 - 2 * lm);
        for (const [side, el2] of [
          ["L", o2.logoA],
          ["R", o2.logoB],
        ]) {
          const ex = EYE_X[side],
            T2 = LOGO_HALF[side];
          el2.setAttribute(
            "d",
            polyD(
              LOGO_MORPH.pill.map((p2, i) => [
                (ex + p2[0]) * (1 - k2) + T2[i][0] * k2,
                (EYE_Y + p2[1]) * (1 - k2) + T2[i][1] * k2,
              ]),
            ),
          );
        }
      }
    const morphing = lm > 0.002,
      logoOp = (morphing ? 1 : ch2.logoOut || 0).toFixed(3);
    (o2._logoOp !== logoOp &&
      ((o2._logoOp = logoOp),
      o2.logoA.setAttribute("opacity", logoOp),
      o2.logoB.setAttribute("opacity", logoOp)),
      o2._eyesHidden !== morphing &&
        ((o2._eyesHidden = morphing),
        o2.eyePosL.setAttribute("opacity", morphing ? 0 : 1),
        o2.eyePosR.setAttribute("opacity", morphing ? 0 : 1)));
    const bAmt = blinkAmount(ch2),
      nx = ch2.flatEyes ? 0 : gx / RANGE.x,
      ny = ch2.flatEyes ? 0 : gy / RANGE.y;
    for (const side of ["L", "R"]) {
      const e = ch2.eye[side],
        b = e.kind === "pill" ? bAmt : 0,
        es =
          Math.max(0, e.s.v) *
          ch2.eyeSize.v *
          ch2["boost" + side].v *
          Math.max(0.2, sc2),
        eyeY = Math.max(0.08, (1 - 0.1 * Math.abs(ny)) * (1 - 0.92 * b)),
        sgn = side === "L" ? -1 : 1,
        ex =
          CE[0] +
          (EYE_X[side] - CE[0]) * sx * (1 - 0.06 * Math.abs(nx)) +
          sgn * ch2.spread.v +
          gx,
        ey = CE[1] + (EYE_Y - CE[1]) * sy + anchor + gy + ch2.eyeDY.v;
      o2["eyePos" + side].setAttribute(
        "transform",
        `translate(${ex.toFixed(2)} ${ey.toFixed(2)})`,
      );
      const esx = es * (1 - 0.16 * Math.max(0, sgn * nx) - 0.04 * Math.abs(nx));
      if (
        (o2["eye" + side].setAttribute(
          "transform",
          `rotate(${ch2["tilt" + side].v}) scale(${esx} ${es * eyeY})`,
        ),
        o2["_kind" + side] !== e.kind)
      ) {
        o2["_kind" + side] = e.kind;
        for (const p2 of o2["eyePaths" + side])
          p2.setAttribute("opacity", p2.dataset.eye === e.kind ? 1 : 0);
      }
    }
  }
  function mount(host2, state) {
    host2.insertAdjacentHTML("beforeend", ollySVG());
    const svg = host2.querySelector("svg"),
      q2 = (n2) => svg.querySelector(`[data-part="${n2}"]`);
    return {
      host: host2,
      svg,
      ch: newChar(state),
      body: q2("body"),
      aura: q2("aura"),
      rings: q2("rings"),
      ck1: q2("ck1"),
      ck2: q2("ck2"),
      ringLines: [
        q2("ck1LineOut"),
        q2("ck1LineIn"),
        q2("ck2LineOut"),
        q2("ck2LineIn"),
      ],
      iiMats: [...svg.querySelectorAll("[data-ii]")],
      iiFilter: svg.querySelector('filter[id$="_ii"]'),
      dotTint: q2("dotTint"),
      tints: [q2("tint0"), q2("tint1"), q2("tint2")],
      clipShape: q2("clipShape"),
      eyeMask: q2("eyeMaskShape"),
      dots: [q2("dot0"), q2("dot1"), q2("dot2")],
      light01: q2("light01"),
      light02: q2("light02"),
      light03: q2("light03"),
      purple: q2("purple"),
      blue: q2("blue"),
      pink: q2("pink"),
      sheen: q2("sheen"),
      topLight: q2("topLight"),
      eyePosL: q2("eyePosL"),
      eyePosR: q2("eyePosR"),
      eyeL: q2("eyeL"),
      eyeR: q2("eyeR"),
      eyePathsL: [...q2("eyeL").querySelectorAll("[data-eye]")],
      eyePathsR: [...q2("eyeR").querySelectorAll("[data-eye]")],
      logoA: q2("logoA"),
      logoB: q2("logoB"),
      fills: {
        blue: q2("blue").querySelector("path"),
        pink: q2("pink").querySelector("path"),
        purple: q2("purple").querySelector("path"),
        light02: q2("light02").querySelector("path"),
        light03: q2("light03").querySelector("path"),
        light01: q2("light01").querySelector("path"),
      },
      blurs: [...svg.querySelectorAll("[data-blob-blur]")],
      backdrop: q2("backdrop"),
      bdBlur: svg.querySelector("[data-bd-blur]"),
      bd: { blue: q2("bdBlue"), pink: q2("bdPink"), purple: q2("bdPurple") },
    };
  }
  const BASE = { blue: "#184EFF", pink: "#F786A5", purple: "#9858FF" },
    GLOW = {
      blue: ["light02", "#DEACE7"],
      pink: ["light03", "#F786A5"],
      purple: ["light01", "#9298F7"],
    },
    BLOB_BLUR = 20.5405,
    DEFAULTS = () => ({
      blur: 80,
      backdrop: { on: !0, op: 45, blur: 16, size: 112, y: 6 },
      adj: {
        all: { h: -2, s: 4, l: -13 },
        blue: { h: 0, s: 0, l: 0 },
        pink: { h: 0, s: 0, l: 0 },
        purple: { h: 0, s: 0, l: 0 },
      },
    }),
    STORE = "olly-orb-colors";
  let cfg = DEFAULTS();
  try {
    const saved2 = JSON.parse(localStorage.getItem(STORE));
    saved2 &&
      saved2.adj &&
      ((cfg = Object.assign(DEFAULTS(), saved2)),
      (cfg.backdrop = Object.assign(DEFAULTS().backdrop, saved2.backdrop)));
  } catch {}
  function hexToHsl(hex) {
    const n2 = parseInt(hex.slice(1), 16),
      r2 = ((n2 >> 16) & 255) / 255,
      g = ((n2 >> 8) & 255) / 255,
      b = (n2 & 255) / 255,
      mx = Math.max(r2, g, b),
      mn = Math.min(r2, g, b),
      l2 = (mx + mn) / 2,
      d = mx - mn;
    let h2 = 0,
      s = 0;
    return (
      d &&
        ((s = d / (1 - Math.abs(2 * l2 - 1))),
        (h2 =
          mx === r2
            ? ((g - b) / d) % 6
            : mx === g
              ? (b - r2) / d + 2
              : (r2 - g) / d + 4),
        (h2 *= 60),
        h2 < 0 && (h2 += 360)),
      [h2, s, l2]
    );
  }
  function hslToHex(h2, s, l2) {
    const c = (1 - Math.abs(2 * l2 - 1)) * s,
      x2 = c * (1 - Math.abs(((h2 / 60) % 2) - 1)),
      m2 = l2 - c / 2,
      [r2, g, b] =
        h2 < 60
          ? [c, x2, 0]
          : h2 < 120
            ? [x2, c, 0]
            : h2 < 180
              ? [0, c, x2]
              : h2 < 240
                ? [0, x2, c]
                : h2 < 300
                  ? [x2, 0, c]
                  : [c, 0, x2];
    return (
      "#" +
      [r2, g, b]
        .map((v2) =>
          Math.round((v2 + m2) * 255)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("")
        .toUpperCase()
    );
  }
  const clamp01 = (v2) => Math.min(1, Math.max(0, v2)),
    push = (v2, d) => clamp01(d >= 0 ? v2 + (1 - v2) * d : v2 * (1 + d));
  function adjust(hex, ...adjs) {
    let [h2, s, l2] = hexToHsl(hex);
    for (const a of adjs)
      ((h2 = (h2 + a.h + 360) % 360),
        (s = push(s, a.s / 100)),
        (l2 = push(l2, a.l / 100)));
    return hslToHex(h2, s, l2);
  }
  function colorsNow() {
    const out = {};
    for (const k2 in BASE) {
      const a = [cfg.adj[k2], cfg.adj.all];
      out[k2] = {
        fill: adjust(BASE[k2], ...a),
        glow: adjust(GLOW[k2][1], ...a),
      };
    }
    return out;
  }
  cfg = EXPORT.cfg;
  let pointer = null,
    energy = 1;
  SCENARIOS.sidebarOpen = {
    name: "Sidebar mở",
    steps: [...SCENARIOS.appear.steps.slice(0, -1), { state: "idleFab" }],
  };
  const PURPOSES = {
    button: {
      group: "Use case",
      label: "Float button (interactive Idle + ring pulse + tooltip)",
      kind: "button",
      desc: "Floating button: breathes, glances at the content, blinks/winks, follows the cursor, winks + tooltip on hover, gentle ring pulse, sleeps after 60s idle.",
    },
    mobile: {
      group: "Use case",
      label: "Mobile icon (look around → wink, loops, no interaction)",
      kind: "scenario",
      scn: "mobileIdle",
      forceLoop: !0,
      desc: "For mobile: no hover or cursor tracking. Olly looks around, winks, rests, then repeats.",
    },
    look: {
      group: "Use case",
      label: "Look around only (loops, no interaction)",
      kind: "scenario",
      scn: "lookOnly",
      forceLoop: !0,
      desc: "Olly only looks around: center → bottom-left → bottom-right → center with a blink, short rest, then repeats.",
    },
    button2: {
      group: "Use case",
      label: "Float button 2 (hover: wink + tooltip → morph)",
      kind: "button",
      hoverMorph: !0,
      desc: "Same as the float button, but on hover: wink + tooltip, then morphs once: hexagon → triangle → cloud → squircle (eyes become the Everfit logo) → back to circle and stays.",
    },
    sidebar: {
      group: "Use case",
      label: "Sidebar icon (Olly appears → Idle)",
      kind: "scenario",
      scn: "sidebarOpen",
      desc: "Sidebar opens: jump in (blur bursts after) → wink → look around → Idle at a fixed size.",
    },
    thinkingChat: {
      group: "Use case",
      label: "Thinking in chat (~32px, holds •••)",
      kind: "state",
      state: "thinking",
      hold: !0,
      desc: "Task running in the chat: no jump, the orb turns straight into 3 bouncing dots and holds until done.",
    },
    appear: {
      group: "Scenarios",
      label: "Olly appears",
      kind: "scenario",
      scn: "appear",
      loopable: !0,
      desc: "Jump in → wink → look around → rest.",
    },
    morph: {
      group: "Scenarios",
      label: "Olly morph",
      kind: "scenario",
      scn: "morph",
      loopable: !0,
      desc: "Circle → hexagon → triangle → cloud → squircle → eyes become the Everfit logo.",
    },
    morph2: {
      group: "Scenarios",
      label: "Morph 2",
      kind: "scenario",
      scn: "morph2",
      loopable: !0,
      desc: "Circle → star → heart → flame → back to circle.",
    },
    idleFab: {
      group: "Looping states",
      label: "Interactive Idle (no ring pulse)",
      kind: "state",
      state: "idleFab",
      desc: "Same as the float button, without ring pulse and tooltip.",
    },
    thinking: {
      group: "Looping states",
      label: "Thinking ••• (loading)",
      kind: "state",
      state: "thinking",
      desc: "Shrinks into 3 bouncing dots, then comes back; loops.",
    },
    idle: {
      group: "Looping states",
      label: "Normal",
      kind: "state",
      state: "idle",
      desc: "Gentle breathing, looks around, blinks.",
    },
    happy: {
      group: "Looping states",
      label: "Happy ^^",
      kind: "state",
      state: "happy",
      desc: "︵ ︵ eyes, small hop.",
    },
    wink: {
      group: "Looping states",
      label: "Wink",
      kind: "state",
      state: "wink",
      desc: "Right-eye wink with a head tilt.",
    },
    celebrate: {
      group: "Looping states",
      label: "Celebrate ★★",
      kind: "state",
      state: "celebrate",
      desc: "Star eyes pop (overshoot) with a glow, small hop.",
    },
    calm: {
      group: "Looping states",
      label: "Relaxed ‿‿",
      kind: "state",
      state: "calm",
      desc: "Closed curved eyes, slow sway.",
    },
    confused: {
      group: "Looping states",
      label: "Confused x x",
      kind: "state",
      state: "confused",
      desc: "x x eyes, head tilt, slight shiver.",
    },
  };
  function setupPurpose(o2, key, opts = {}) {
    const P2 = PURPOSES[key],
      ch2 = (o2.ch = newChar("idle"));
    ((ch2.loop = !!opts.loop), (ch2.loop = !0), startScenario(ch2, P2.scn));
  }
  function applyColorsTo(o2) {
    const cols = colorsNow(),
      bd2 = cfg.backdrop;
    for (const k2 in BASE)
      (o2.fills[k2].setAttribute("fill", cols[k2].fill),
        o2.fills[GLOW[k2][0]].setAttribute("fill", cols[k2].glow));
    for (const b of o2.blurs)
      b.setAttribute("stdDeviation", ((BLOB_BLUR * cfg.blur) / 100).toFixed(4));
    for (const k2 in BASE)
      o2.bd[k2].firstElementChild.setAttribute("fill", cols[k2].fill);
    ((o2.backdrop.style.display = bd2.on && bd2.op > 0 ? "" : "none"),
      o2.backdrop.setAttribute("opacity", bd2.op / 100),
      o2.backdrop.setAttribute(
        "transform",
        `translate(0 ${bd2.y}) translate(${C2[0]} ${C2[1]}) scale(${bd2.size / 100}) translate(${-95.0965} ${-100.555})`,
      ),
      o2.bdBlur.setAttribute("stdDeviation", bd2.blur));
  }
  const host = box.querySelector(".olly-canvas"),
    o = mount(host, "idle");
  ((o.colorMul = EXPORT.colorMul), (o.auraK = EXPORT.auraK), applyColorsTo(o));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  reduce
    ? ((o.ch = newChar("idle")), renderChar(o.ch, o, 0))
    : setupPurpose(o, EXPORT.purpose, { loop: EXPORT.loop });
  const onMove = (e) => {
    ((!pointer ||
      Math.hypot(e.clientX - pointer[0], e.clientY - pointer[1]) > 2) &&
      (lastActiveAt = performance.now()),
      (pointer = [e.clientX, e.clientY]));
  };
  addEventListener("pointermove", onMove);
  let last2 = performance.now(),
    tc2 = 0,
    raf = 0;
  function frame(now) {
    const dt = Math.min(0.03333333333333333, (now - last2) / 1e3);
    ((last2 = now),
      (tc2 += dt),
      stepChar(o.ch, o, dt),
      renderChar(o.ch, o, tc2 * (o.colorMul || 1)),
      (raf = requestAnimationFrame(frame)));
  }
  return (
    reduce || (raf = requestAnimationFrame(frame)),
    () => {
      (cancelAnimationFrame(raf),
        removeEventListener("pointermove", onMove),
        host.replaceChildren());
    }
  );
}
