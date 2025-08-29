import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  
  // Handle robots.txt
  if (pathname === '/robots.txt') {
    return NextResponse.rewrite(new URL('/api/robots.txt', request.url));
  }
  
  // Handle sitemap.xml
  if (pathname === '/sitemap.xml') {
    return NextResponse.rewrite(new URL('/api/sitemap.xml', request.url));
  }
  
  // Handle image sitemap
  if (pathname === '/sitemap-images.xml') {
    return NextResponse.rewrite(new URL('/api/sitemap-images.xml', request.url));
  }
  
  // Handle SEO-friendly redirects
  if (pathname.startsWith('/convert/')) {
    // Ensure conversion tool URLs are lowercase and use hyphens
    const normalizedPath = pathname.toLowerCase().replace(/[_\s]+/g, '-');
    if (pathname !== normalizedPath) {
      return NextResponse.redirect(new URL(`${normalizedPath}${search}`, request.url), 301);
    }
  }
  
  // Handle format glossary redirects
  if (pathname.startsWith('/glossary/')) {
    const normalizedPath = pathname.toLowerCase();
    if (pathname !== normalizedPath) {
      return NextResponse.redirect(new URL(`${normalizedPath}${search}`, request.url), 301);
    }
  }
  
  // Handle machine compatibility redirects
  if (pathname.startsWith('/machines/')) {
    const normalizedPath = pathname.toLowerCase().replace(/[_\s]+/g, '-');
    if (pathname !== normalizedPath) {
      return NextResponse.redirect(new URL(`${normalizedPath}${search}`, request.url), 301);
    }
  }
  
  // Handle tutorial redirects
  if (pathname.startsWith('/how-to/')) {
    const normalizedPath = pathname.toLowerCase().replace(/[_\s]+/g, '-');
    if (pathname !== normalizedPath) {
      return NextResponse.redirect(new URL(`${normalizedPath}${search}`, request.url), 301);
    }
  }
  
  // Handle comparison redirects
  if (pathname.startsWith('/compare/')) {
    const normalizedPath = pathname.toLowerCase().replace(/[_\s]+/g, '-');
    if (pathname !== normalizedPath) {
      return NextResponse.redirect(new URL(`${normalizedPath}${search}`, request.url), 301);
    }
  }
  
  // Add security headers
  const response = NextResponse.next();
  
  // SEO and security headers
  response.headers.set('X-Robots-Tag', 'index, follow');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Cache control for static assets
  if (pathname.startsWith('/images/') || 
      pathname.startsWith('/icons/') || 
      pathname.startsWith('/assets/') ||
      pathname.endsWith('.css') ||
      pathname.endsWith('.js')) {
    response.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  }
  
  // Cache control for API routes
  if (pathname.startsWith('/api/')) {
    if (pathname.includes('sitemap') || pathname.includes('robots')) {
      response.headers.set('Cache-Control', 'public, max-age=86400'); // 24 hours
    } else if (pathname.includes('embroidery/metrics')) {
      response.headers.set('Cache-Control', 'public, max-age=300'); // 5 minutes
    }
  }
  
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files
     */
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
};