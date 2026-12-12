import { articleRoute } from '@/app/components/site-doc-page';
import { communitySource } from '@/lib/source';

const { Page, generateMetadata, generateStaticParams } = articleRoute(communitySource);

export { Page as default, generateMetadata, generateStaticParams };
