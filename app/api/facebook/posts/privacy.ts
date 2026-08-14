import {
  classifyFacebookProject,
  getFacebookPostUrl,
  getFacebookProjectDescription,
  getFacebookProjectLocation,
  getFacebookProjectTags,
  getFacebookProjectTitle,
  isFacebookProject,
  type FacebookPost,
} from "../../../lib/facebook.ts";

export function normalizeFacebookPost(post: FacebookPost): FacebookPost {
  const localizedPost = {
    ...post,
    public_location: getFacebookProjectLocation(post),
  } satisfies FacebookPost;

  return {
    ...localizedPost,
    facebook_url: localizedPost.facebook_url || getFacebookPostUrl(localizedPost),
    public_title: getFacebookProjectTitle(localizedPost),
    public_summary: getFacebookProjectDescription(localizedPost),
    project_categories: classifyFacebookProject(localizedPost),
    public_tags: getFacebookProjectTags(localizedPost),
    is_project: isFacebookProject(localizedPost),
  } satisfies FacebookPost;
}
