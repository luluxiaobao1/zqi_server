// 允许导入 CSS 文件（side-effect imports）
declare module '*.css' {
  const content: Record<string, string>;
  export default content;
}
