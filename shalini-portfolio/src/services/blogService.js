import { supabase, isSupabaseConfigured } from "./supabaseClient";

const LIKE_KEY_PREFIX = "blog_liked_";

export async function fetchBlogPost(slug) {
  if (!isSupabaseConfigured) return null;

  const { data, error } = await supabase
    .from("blog_posts")
    .select(
      `
      id,
      blog_likes ( id ),
      blog_comments ( id, commenter_name, comment_text, created_at )
    `,
    )
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (error || !data) {
    console.error("Error fetching blog post:", error);
    return null;
  }

  return {
    likeCount: data.blog_likes?.length || 0,
    comments: (data.blog_comments || []).sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at),
    ),
  };
}

export async function likeBlogPost(postId) {
  if (!isSupabaseConfigured) return { liked: false };

  const storageKey = LIKE_KEY_PREFIX + postId;
  const saved = localStorage.getItem(storageKey);
  // Only old likes used device traits. New votes use a random per-post ID.
  const fingerprint =
    saved === "1" ? legacyFingerprint() : saved || crypto.randomUUID();

  // Check if already liked via localStorage
  if (saved) {
    // Unlike: remove
    const { error: deleteError, count } = await supabase
      .from("blog_likes")
      .delete({ count: "exact" })
      .eq("post_id", postId)
      .eq("fingerprint", fingerprint);

    if (deleteError) throw deleteError;
    if (!count) {
      localStorage.removeItem(storageKey);
      return { liked: false, unchanged: true };
    }
    localStorage.removeItem(storageKey);
    return { liked: false };
  }

  // Like
  const { error } = await supabase
    .from("blog_likes")
    .insert({ post_id: postId, fingerprint });

  if (error) {
    console.error("Error liking post:", error);
    return { liked: false };
  }

  localStorage.setItem(storageKey, fingerprint);
  return { liked: true };
}

/**
 * Check if user has liked a post
 */
export function isPostLiked(postId) {
  return !!localStorage.getItem(LIKE_KEY_PREFIX + postId);
}

/**
 * Add a comment to a blog post
 */
export async function addComment(postId, commenterName, commentText) {
  if (!isSupabaseConfigured) return null;

  const { data, error } = await supabase
    .from("blog_comments")
    .insert({
      post_id: postId,
      commenter_name: commenterName.trim(),
      comment_text: commentText.trim(),
    })
    .select()
    .single();

  if (error) {
    console.error("Error adding comment:", error);
    return null;
  }
  return data;
}

/**
 * Simple fingerprint based on browser info
 */
function legacyFingerprint() {
  const nav = window.navigator;
  const raw = [
    nav.userAgent,
    nav.language,
    screen.width,
    screen.height,
    new Date().getTimezoneOffset(),
  ].join("|");

  // Simple hash
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    const char = raw.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return "fp_" + Math.abs(hash).toString(36);
}

/**
 * Subscribe to the blog newsletter
 */
export async function subscribeToNewsletter(email) {
  if (!isSupabaseConfigured)
    return { success: false, error: "Service unavailable" };

  const safeEmail = String(email || "")
    .trim()
    .toLowerCase();
  if (!safeEmail || !safeEmail.includes("@")) {
    return { success: false, error: "Invalid email address" };
  }

  const { error } = await supabase
    .from("blog_subscribers")
    .insert([{ email: safeEmail }]);

  if (error) {
    // Check for unique constraint violation (code 23505)
    if (error.code === "23505") {
      return { success: false, error: "This email is already subscribed!" };
    }
    console.error("Error subscribing:", error);
    return { success: false, error: "Failed to subscribe. Please try again." };
  }

  return { success: true };
}
