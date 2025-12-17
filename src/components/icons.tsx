import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="m8 12.5 2.5 2.5 5-5" />
      <path d="m18 9 2-2" />
      <path d="m6 9-2-2" />
      <path d="m18 15 2 2" />
      <path d="m6 15-2 2" />
    </svg>
  );
}
