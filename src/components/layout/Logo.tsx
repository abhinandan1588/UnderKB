import { siteConfig } from '@/config/site';

/** The UnderKB folded-"U" mark — identical artwork to public/favicon.svg. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <path d="M7 4L15 9.2V24L7 18V4Z" fill="#4F46E5" />
      <path d="M33 4L25 9.2V24L33 18V4Z" fill="#4F46E5" />
      <path d="M7 14.5L15 20.5V24L7 18V14.5Z" fill="#3730A3" />
      <path d="M33 14.5L25 20.5V24L33 18V14.5Z" fill="#3730A3" />
      <path d="M33 16.5V26.8C33 28.6 32 30.2 30.4 31.1L26.5 33.3L19.5 28L33 16.5Z" fill="#2563EB" />
      <path d="M7 16.5V26.8C7 28.6 8 30.2 9.6 31.1L20 37L26.5 33.3L7 16.5Z" fill="#10B981" />
    </svg>
  );
}

/** Lockup: mark + wordmark. Used in the Navbar and Footer. */
export function Logo({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const markClass = size === 'sm' ? 'h-6 w-6' : 'h-8 w-8';
  const textClass = size === 'sm' ? 'text-sm' : 'text-base';
  return (
    <span className="flex items-center gap-2">
      <LogoMark className={`${markClass} shrink-0`} />
      <span className={`${textClass} font-bold tracking-tight text-slate-900`}>{siteConfig.name}</span>
    </span>
  );
}
