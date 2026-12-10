import React, { Suspense } from 'react';
import DocumentReaderClient from '@/components/DocumentReaderClient';
import { MINISTRY_DOCUMENTS } from '@/lib/ministry-documents';

export function generateStaticParams() {
  return MINISTRY_DOCUMENTS.map((doc) => ({
    slug: doc.slug,
  }));
}

async function ResolvedDocumentReader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <DocumentReaderClient slug={slug} />;
}

export default function DocumentReaderPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div>
      <style>{`
        .document-reader-wrapper p  a {
          text-decoration: underline !important;
          color: lightblue !important;
        }
      `}</style>
      <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F4EF] text-stone-600 p-8 text-sm">
          Loading document...
        </div>
      }
    >
      <ResolvedDocumentReader params={params} />
    </Suspense>
    </div>
  );
}