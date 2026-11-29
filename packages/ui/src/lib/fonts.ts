/*
 * 字体：在应用的根布局里导入一次即可。
 * Fontsource 的包已经按 unicode-range 切片，浏览器只下载页面上用到的字；
 * 字体文件经 Next.js 打包，从自己的域名加载（国内访问不受 Google Fonts 影响）。
 *
 * 换正文字体时，改这里的导入和 tokens.css 里的 --font-sans。
 */
import "@fontsource-variable/noto-sans-sc/wght.css";
import "@fontsource/maple-mono/400.css";
import "@fontsource/maple-mono/500.css";
