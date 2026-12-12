import { articleRoute } from '@/app/components/site-doc-page';
import { blogSource } from '@/lib/source';

const { Page, generateMetadata, generateStaticParams } = articleRoute(blogSource);

export { Page as default, generateMetadata, generateStaticParams };
