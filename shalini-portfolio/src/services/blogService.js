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
  if (saved && !saved.startsWith("v2:")) return { liked: true, legacy: true };
  const token = saved ? saved.slice(3) : crypto.randomUUID();
  const { data: changed, error } = await supabase.rpc("portfolio_like", {
    p_post: postId,
    p_token: token,
    p_liked: !saved,
  });
  if (error) throw error;
  if (saved) localStorage.removeItem(storageKey);
  else localStorage.setItem(storageKey, "v2:" + token);
  return { liked: !saved, unchanged: !changed };
}

export function likeState(postId) {
  const token = localStorage.getItem(LIKE_KEY_PREFIX + postId);
  return {
    liked: Boolean(token),
    legacy: Boolean(token && !token.startsWith("v2:")),
  };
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
