import ProjectView, { projectMetadata, projectParams } from '@/views/project';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = projectParams;

export async function generateMetadata({ params }: Props) {
  return projectMetadata('ko', (await params).slug);
}

export default async function Page({ params }: Props) {
  return <ProjectView locale="ko" slug={(await params).slug} />;
}
