import type { NextConfig } from "next";

// 모든 페이지를 빌드 시점에 정적으로 만든다. 서버에서 실행되는 코드는 없다.
const nextConfig: NextConfig = {
  poweredByHeader: false,
};

export default nextConfig;
