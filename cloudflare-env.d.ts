declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    GARAGE_ADMIN_EMAIL?: string;
    BUCKET?: R2Bucket;
  }
}
