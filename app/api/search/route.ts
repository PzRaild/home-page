import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get('q')
    const type = searchParams.get('type') // 'posts' | 'albums' | 'all'

    if (!query || query.trim().length === 0) {
      return NextResponse.json({ posts: [], albums: [] })
    }

    const searchTerm = query.trim()

    const results: {
      posts: any[]
      albums: any[]
    } = {
      posts: [],
      albums: [],
    }

    // 搜索文章
    if (type === 'all' || type === 'posts' || !type) {
      const posts = await prisma.post.findMany({
        where: {
          OR: [
            { title: { contains: searchTerm } },
            { content: { contains: searchTerm } },
            { excerpt: { contains: searchTerm } },
            { tags: { contains: searchTerm } },
          ],
          published: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 20,
      })
      results.posts = posts
    }

    // 搜索相册
    if (type === 'all' || type === 'albums' || !type) {
      const albums = await prisma.album.findMany({
        where: {
          OR: [
            { title: { contains: searchTerm } },
            { description: { contains: searchTerm } },
          ],
          published: true,
        },
        include: {
          _count: {
            select: { media: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 20,
      })
      results.albums = albums
    }

    return NextResponse.json(results)
  } catch (error) {
    console.error('Error searching:', error)
    return NextResponse.json(
      { error: 'Failed to search' },
      { status: 500 }
    )
  }
}

