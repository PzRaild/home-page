import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '个人主页',
  description: '我的个人主页和博客',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}

