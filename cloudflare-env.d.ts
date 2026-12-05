declare namespace Cloudflare {
  interface Env {
    GEMINI_API_KEY?: string;
    GEMINI_MODEL?: string;
    MODEL_URL?: string;
    MODEL_NAME?: string;
    MODEL_API_KEY?: string;
    YOUTUBE_API_KEY?: string;
    DB?: D1Database;
    BUCKET?: R2Bucket;
  }
}
