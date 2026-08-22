import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(cleanup);

// next/image renders a plain img in tests so alt/src assertions stay simple.
vi.mock('next/image', () => ({
  default: (props: Record<string, unknown>) => {
    const { src, alt, ...rest } = props as { src: string; alt: string };
    delete (rest as Record<string, unknown>).blurDataURL;
    delete (rest as Record<string, unknown>).placeholder;
    delete (rest as Record<string, unknown>).priority;
    delete (rest as Record<string, unknown>).fill;
    delete (rest as Record<string, unknown>).sizes;
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={typeof src === 'string' ? src : ''} alt={alt} {...rest} />;
  },
}));
