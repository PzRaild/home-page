import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// 获取所有相册
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const published = searchParams.get('published')
    
    const albums = await prisma.album.findMany({
      where: published === 'true' ? { published: true } : undefined,
      include: {
        media: {
          orderBy: { createdAt: 'asc' },
        },
        _count: {
          select: { media: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    })
    
    return NextResponse.json(albums)
  } catch (error) {
    console.error('Error fetching albums:', error)
    return NextResponse.json(
      { error: 'Failed to fetch albums' },
      { status: 500 }
    )
  }
}

// 创建新相册
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, description, published } = body

    if (!title) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      )
    }

    const album = await prisma.album.create({
      data: {
        title,
        description,
        published: published ?? false,
      },
    })

    return NextResponse.json(album, { status: 201 })
  } catch (error) {
    console.error('Error creating album:', error)
    return NextResponse.json(
      { error: 'Failed to create album' },
      { status: 500 }
    )
  }
}

