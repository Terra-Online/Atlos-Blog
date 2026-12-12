import { articleRoute } from '@/app/components/site-doc-page';
import { source } from '@/lib/source';

const { Page, generateMetadata, generateStaticParams } = articleRoute(source);

export { Page as default, generateMetadata, generateStaticParams };
