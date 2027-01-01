import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { urls } from '@/lib/urls';
import './globals.css';

export const metadata: Metadata = { title: 'Página no encontrada' };

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="container py-20">
        <h1 className="font-heading text-3xl">No encontramos esa página</h1>
        <p className="mt-4 text-ink/80">Puede que el link haya cambiado. Los productos están todos acá:</p>
        <Link href={urls.productos} className="btn-primary mt-6">
          Mirá los productos
        </Link>
      </main>
      <Footer />
    </>
  );
}
