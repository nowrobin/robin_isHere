import { projectOgImage } from '@/views/project-og';
import { projectParams } from '@/views/project';

export const alt = 'Project';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const generateStaticParams = projectParams;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  return projectOgImage('en', (await params).slug);
}
