import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// 删除媒体文件
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const media = await prisma.media.findUnique({
      where: { id: params.id },
    })

    if (!media) {
      return NextResponse.json(
        { error: 'Media not found' },
        { status: 404 }
      )
    }

    // 删除文件
    const { unlink } = await import('fs/promises')
    const { join } = await import('path')
    const filepath = join(process.cwd(), 'public', media.path)
    
    try {
      await unlink(filepath)
    } catch (error) {
      console.error('Error deleting file:', error)
      // 继续删除数据库记录
    }

    // 删除数据库记录
    await prisma.media.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: 'Media deleted successfully' })
  } catch (error) {
    console.error('Error deleting media:', error)
    return NextResponse.json(
      { error: 'Failed to delete media' },
      { status: 500 }
    )
  }
}

