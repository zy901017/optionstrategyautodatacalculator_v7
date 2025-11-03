export const metadata = { title: "Option Strategy v4.3 (WYSIWYG + Hedging + Docs)", description: "V4 flow with hedge legs and full strategy docs" };
export default function RootLayout({ children }: { children: React.ReactNode }){
  return (
    <html lang="zh-CN">
      <head><meta charSet="utf-8" /></head>
      <body>{children}</body>
    </html>
  );
}
