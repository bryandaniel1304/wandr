import { ScrollViewStyleReset } from 'expo-router/html';
import type { ReactNode } from 'react';

export default function Root({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <title>Wandr</title>
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: page }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

const page = `
html, body, #root {
  height: 100%;
  margin: 0;
  background: #1B1440;
}
`;
