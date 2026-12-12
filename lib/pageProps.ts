/** Props handed to page components by the Worker router (replaces Fresh's PageProps). */
export type PageProps<T = unknown> = {
  url: URL;
  params: Record<string, string>;
  data: T;
};
