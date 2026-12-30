declare module "*.css";
declare module "*.svg" {
  const source: string;
  export default source;
}

declare module "*?raw" {
  const source: string;
  export default source;
}
