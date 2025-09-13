import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  /* config options here */
  env: {
    REACT_APP_API_URL: process.env.REACT_APP_API_URL,
    REACT_APP_SOLANA_NETWORK: process.env.REACT_APP_SOLANA_NETWORK,
  },
}

export default nextConfig
