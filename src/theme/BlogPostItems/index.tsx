/// <reference types="@docusaurus/theme-classic" />
import React, {type ReactNode} from 'react';
import {BlogPostProvider} from '@docusaurus/plugin-content-blog/client';
import type {PropBlogPostContent} from '@docusaurus/plugin-content-blog';
import useRouteContext from '@docusaurus/useRouteContext';
import BlogPostItem from '@theme/BlogPostItem';
import type {Props} from '@theme/BlogPostItems';

// Swizzled (ejected) from @docusaurus/theme-classic: the posts on a blog's list pages (the blog itself, tag pages and
// author pages). On these pages, the Tips & Tricks blog shows a glimpse of each post instead of the whole post: its
// `description` from the front matter, and a "Read more" button that opens the full post.
// To show more than the description, put a {/* truncate */} line in the post: everything above it is shown instead.
//
// DEV NOTE: Docusaurus only shows "Read more" for posts with a truncate line. Previews pass `hasTruncateMarker: true`
// to the stock BlogPostItem, so its footer shows the button. Without a `description`, Docusaurus uses the post's
// first paragraph. Docusaurus doesn't list this component as safe to swizzle; check it again when upgrading.

// The blogs that show previews, by plugin id. 'default' is Tips & Tricks; the changelog ('second-blog') shows full posts.
// DEV NOTE: src/css/docusaurus/blog.css makes preview cards clickable as a whole, for the same blogs
// (html.plugin-id-default). Add a blog in both places.
const PREVIEW_BLOGS = ['default'];

function asPreview(content: PropBlogPostContent): PropBlogPostContent {
  // BlogPostProvider only reads these fields, so a plain object is enough.
  return {
    frontMatter: content.frontMatter,
    assets: content.assets,
    toc: content.toc,
    metadata: {...content.metadata, hasTruncateMarker: true},
  } as unknown as PropBlogPostContent;
}

export default function BlogPostItems({items, component: BlogPostItemComponent = BlogPostItem}: Props): ReactNode {
  const showPreviews = PREVIEW_BLOGS.includes(useRouteContext().plugin.id);
  return (
    <>
      {items.map(({content: BlogPostContent}) => {
        const {metadata} = BlogPostContent;
        const preview = showPreviews && !metadata.hasTruncateMarker;
        return (
          <BlogPostProvider key={metadata.permalink} content={preview ? asPreview(BlogPostContent) : BlogPostContent}>
            <BlogPostItemComponent>{preview ? <p>{metadata.description}</p> : <BlogPostContent />}</BlogPostItemComponent>
          </BlogPostProvider>
        );
      })}
    </>
  );
}
