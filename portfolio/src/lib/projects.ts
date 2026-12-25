import { getCollection } from 'astro:content';

/** Published projects, in display order. */
export const getProjects = async () =>
  (await getCollection('projects', ({ data }) => !data.draft)).sort((a, b) => a.data.order - b.data.order);
