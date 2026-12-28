/** 코드블록 색. 밝은 화면은 Catppuccin Latte, 어두운 화면은 Catppuccin Mocha를 쓴다. */
export const codeThemes = { light: "catppuccin-latte", dark: "catppuccin-mocha" };

/**
 * Latte의 원래 색은 밝은 배경에서 흐리다. 색상은 그대로 두고 어둡게만 해서
 * 강조한 줄(--surface 위에 --accent 13%)에서도 대비가 4.5:1을 넘게 한다.
 */
export const codeColorReplacements = {
  "catppuccin-latte": {
    "#7c7f93": "#606272",
    "#6c6f85": "#606276",
    "#40a02b": "#2d711e",
    "#ea76cb": "#924a7f",
    "#fe640b": "#aa4307",
    "#8839ef": "#7f35df",
    "#179299": "#116e74",
    "#1e66f5": "#1b5ad9",
    "#df8e1d": "#8a5812",
    "#e64553": "#b33641",
    "#d20f39": "#c60e36",
    "#04a5e5": "#036a94",
    "#dd7878": "#945050",
    "#dc8a78": "#89564b",
    "#7287fd": "#4f5daf",
    "#209fb5": "#166d7c",
  },
};
