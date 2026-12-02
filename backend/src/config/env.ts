
import path from 'path';
import { fileURLToPath } from 'url';

if (!process.env.VERCEL) {
  const dotenv = await import('dotenv');

  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);

  dotenv.config({
    path: path.resolve(__dirname, '../../.env')
  });
}

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error(
    'JWT_SECRET must be configured with at least 32 characters.'
  );
}
