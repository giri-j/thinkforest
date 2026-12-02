import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 블로그 글 본문 이미지의 가로·세로는 빌드할 때 public에서 읽는다(MDXContent).
  // 그 코드 때문에 Vercel이 public 전체(프레임 이미지 수백 MB)를 서버 함수에 묶지 않도록 뺀다.
  // public 파일은 CDN이 바로 내주므로 서버 함수에는 필요 없다.
  outputFileTracingExcludes: {
    "/blog/[slug]": ["./public/**/*"],
  },
};

export default nextConfig;
