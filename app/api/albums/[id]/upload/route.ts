import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const formData = await request.formData()
    const files = formData.getAll('files') as File[]

    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: 'No files provided' },
        { status: 400 }
      )
    }

    // 检查相册是否存在
    const album = await prisma.album.findUnique({
      where: { id: params.id },
    })

    if (!album) {
      return NextResponse.json(
        { error: 'Album not found' },
        { status: 404 }
      )
    }

    // 创建上传目录
    const uploadDir = join(process.cwd(), 'public', 'uploads', params.id)
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true })
    }

    const uploadedMedia = []

    for (const file of files) {
      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)

      // 生成唯一文件名
      const timestamp = Date.now()
      const randomStr = Math.random().toString(36).substring(2, 15)
      const ext = file.name.split('.').pop()
      const filename = `${timestamp}-${randomStr}.${ext}`
      const filepath = join(uploadDir, filename)
      const relativePath = `/uploads/${params.id}/${filename}`

      // 保存文件
      await writeFile(filepath, buffer)

      // 判断文件类型
      const mimeType = file.type
      const isImage = mimeType.startsWith('image/')
      const isVideo = mimeType.startsWith('video/')
      const type = isImage ? 'image' : isVideo ? 'video' : 'other'

      // 创建媒体记录
      const media = await prisma.media.create({
        data: {
          albumId: params.id,
          filename,
          originalName: file.name,
          path: relativePath,
          type,
          mimeType,
          size: file.size,
        },
      })

      uploadedMedia.push(media)

      // 如果是第一个上传的文件且相册没有封面，设置为封面
      if (!album.coverImage && isImage) {
        await prisma.album.update({
          where: { id: params.id },
          data: { coverImage: relativePath },
        })
      }
    }

    return NextResponse.json({ media: uploadedMedia }, { status: 201 })
  } catch (error) {
    console.error('Error uploading files:', error)
    return NextResponse.json(
      { error: 'Failed to upload files' },
      { status: 500 }
    )
  }
}

