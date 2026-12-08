const isDev = process.env.NODE_ENV !== "production";

/** @type {import('next').NextConfig} */
const nextConfig = isDev
  ? {
      // Dev: forward /api to the local PHP server (php -S localhost:8000 server/router.php).
      trailingSlash: false,
      async rewrites() {
        return [{ source: "/api/:path*", destination: "http://localhost:8000/api/:path*" }];
      },
    }
  : { output: "export", trailingSlash: true };

export default nextConfig;
