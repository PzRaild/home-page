import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// 获取关于我信息
export async function GET() {
  try {
    // 检查 prisma.about 是否存在
    if (!prisma.about) {
      console.error('About model not available in Prisma client')
      // 返回默认数据
      return NextResponse.json({
        id: 'default',
        name: '你的名字',
        bio: '在这里写下你的个人简介',
        avatar: null,
        email: null,
        location: null,
        website: null,
        github: null,
        twitter: null,
        linkedin: null,
        skills: '[]',
        content: '# 关于我\n\n在这里写下更多关于你的信息...',
        updatedAt: new Date().toISOString(),
      })
    }

    let about = await prisma.about.findFirst()

    // 如果没有记录，创建一个默认的
    if (!about) {
      about = await prisma.about.create({
        data: {
          name: '你的名字',
          bio: '在这里写下你的个人简介',
          content: '# 关于我\n\n在这里写下更多关于你的信息...',
        },
      })
    }

    return NextResponse.json(about)
  } catch (error) {
    console.error('Error fetching about:', error)
    // 返回默认数据而不是错误
    return NextResponse.json({
      id: 'default',
      name: '你的名字',
      bio: '在这里写下你的个人简介',
      avatar: null,
      email: null,
      location: null,
      website: null,
      github: null,
      twitter: null,
      linkedin: null,
      skills: '[]',
      content: '# 关于我\n\n在这里写下更多关于你的信息...',
      updatedAt: new Date().toISOString(),
    })
  }
}

// 更新关于我信息
export async function PUT(request: NextRequest) {
  try {
    // 检查 prisma.about 是否存在
    if (!prisma.about) {
      console.error('About model not available in Prisma client')
      return NextResponse.json(
        { error: 'About model not available. Please restart the server.' },
        { status: 500 }
      )
    }

    const body = await request.json()
    const {
      name,
      bio,
      avatar,
      email,
      location,
      website,
      github,
      twitter,
      linkedin,
      skills,
      content,
    } = body

    let about = await prisma.about.findFirst()

    if (about) {
      about = await prisma.about.update({
        where: { id: about.id },
        data: {
          ...(name !== undefined && { name }),
          ...(bio !== undefined && { bio }),
          ...(avatar !== undefined && { avatar }),
          ...(email !== undefined && { email }),
          ...(location !== undefined && { location }),
          ...(website !== undefined && { website }),
          ...(github !== undefined && { github }),
          ...(twitter !== undefined && { twitter }),
          ...(linkedin !== undefined && { linkedin }),
          ...(skills !== undefined && { skills: typeof skills === 'string' ? skills : JSON.stringify(skills) }),
          ...(content !== undefined && { content }),
        },
      })
    } else {
      about = await prisma.about.create({
        data: {
          name: name || '你的名字',
          bio: bio || '',
          avatar,
          email,
          location,
          website,
          github,
          twitter,
          linkedin,
          skills: typeof skills === 'string' ? skills : JSON.stringify(skills || []),
          content: content || '',
        },
      })
    }

    return NextResponse.json(about)
  } catch (error) {
    console.error('Error updating about:', error)
    return NextResponse.json(
      { error: 'Failed to update about' },
      { status: 500 }
    )
  }
}

