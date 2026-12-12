import { articleRoute } from '@/app/components/site-doc-page';
import { sponsorsSource } from '@/lib/source';

const { Page, generateMetadata, generateStaticParams } = articleRoute(sponsorsSource);

export { Page as default, generateMetadata, generateStaticParams };
