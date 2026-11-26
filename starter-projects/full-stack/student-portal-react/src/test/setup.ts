// Runs before every test file (see vite.config.ts -> test.setupFiles).
import '@testing-library/jest-dom/vitest'; // adds matchers such as toBeInTheDocument()
import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';

// findBy*/waitFor give up after 1 s by default; slow CI machines need a little longer.
configure({ asyncUtilTimeout: 4000 });

afterEach(() => {
  cleanup(); // unmount whatever the test rendered
  sessionStorage.clear(); // never let a token leak from one test into the next
});
