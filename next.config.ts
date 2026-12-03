import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  serverExternalPackages: ["unpdf", "bcryptjs"],
  outputFileTracingRoot: path.join(__dirname),
};

export default nextConfig;
