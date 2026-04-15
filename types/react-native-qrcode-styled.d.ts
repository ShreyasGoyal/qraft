// The library ships type declarations under lib/typescript/module but its
// package.json doesn't expose them, so TypeScript can't find them via module
// resolution. We re-export from the actual typings path here.
declare module 'react-native-qrcode-styled' {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const QRCodeStyled: any;
  export default QRCodeStyled;
  export type QRCodeMessage = string;
  export type QRCodeOptions = Record<string, unknown>;
  export type EyeOptions = Record<string, unknown>;
  export type CornerType = 'rounded' | 'cut';
}
