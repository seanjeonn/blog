/** 첫 화면이 그려지기 전에 저장된 선택을 적용한다. 선택이 없으면 시스템 설정을 따른다. */
export const themeScript = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
