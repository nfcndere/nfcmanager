declare module 'next' {
  export type Metadata = Record<string, unknown>;
  export type Viewport = {
    colorScheme?: 'light' | 'dark' | 'auto';
    themeColor?: string | number;
    width?: 'device-width' | 'initial' | number;
    height?: 'device-height' | 'initial' | number;
    initialScale?: number;
  };
  export type RedirectType = 'replace' | 'push';
  export function redirect(path: string, type?: RedirectType): never;
  export function notFound(): never;
}

declare module 'next/link' {
  const Link: any;
  export default Link;
}

declare module 'next/navigation' {
  export function redirect(path: string, type?: 'replace' | 'push'): never;
  export function useRouter(): { push: (href: string) => void; replace: (href: string) => void; refresh: () => void; };
  export function usePathname(): string;
  export function useSearchParams(): URLSearchParams;
}

declare module 'next/headers' {
  export function cookies(): { get(name: string): { value: string } | undefined };
}

declare module 'next/server' {
  export class NextRequest extends Request {
    constructor(input: RequestInfo | URL, init?: RequestInit);
    cookies: { get(name: string): { value: string } | undefined };
    nextUrl: URL;
  }

  export class NextResponse extends Response {
    static json(body: unknown, init?: { status?: number; headers?: HeadersInit }): NextResponse;
    static next(init?: ResponseInit): NextResponse;
    static redirect(url: string | URL, init?: number | ResponseInit): NextResponse;
    constructor(body?: BodyInit | null, init?: ResponseInit);
    cookies: { set(name: string, value: string, options?: Record<string, unknown>): void };
  }

  export type RequestInitWithBody = RequestInit & { body?: BodyInit | null };
}
