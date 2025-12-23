'use client'

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import Image from 'next/image'

export default function SearchPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [type, setType] = useState<'all' | 'posts' | 'albums'>('all')
  const [results, setResults] = useState<{
    posts: any[]
    albums: any[]
  }>({ posts: [], albums: [] })
  const [loading, setLoading] = useState(false)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return

    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('q', query.trim())
      if (type !== 'all') {
        params.set('type', type)
      }

      const response = await fetch(`/api/search?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setResults(data)
        // 更新URL但不刷新页面
        router.push(`/search?q=${encodeURIComponent(query.trim())}${type !== 'all' ? `&type=${type}` : ''}`, { scroll: false })
      }
    } catch (error) {
      console.error('Error searching:', error)
    } finally {
      setLoading(false)
    }
  }

  // 初始搜索
  useEffect(() => {
    if (query) {
      const performSearch = async () => {
        setLoading(true)
        try {
          const params = new URLSearchParams()
          params.set('q', query.trim())
          if (type !== 'all') {
            params.set('type', type)
          }

          const response = await fetch(`/api/search?${params.toString()}`)
          if (response.ok) {
            const data = await response.json()
            setResults(data)
          }
        } catch (error) {
          console.error('Error searching:', error)
        } finally {
          setLoading(false)
        }
      }
      performSearch()
    }
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8 sm:py-12 max-w-6xl">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium transition-colors group"
          >
            <svg className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            返回首页
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-6">
            搜索
          </h1>

          <form onSubmit={handleSearch} className="flex gap-4">
            <div className="flex-1 relative">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索文章、相册..."
                className="w-full px-4 py-3 pl-12 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-all"
              />
              <svg className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as 'all' | 'posts' | 'albums')}
              className="px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="all">全部</option>
              <option value="posts">文章</option>
              <option value="albums">相册</option>
            </select>
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? '搜索中...' : '搜索'}
            </button>
          </form>
        </div>

        {/* 搜索结果 */}
        {query && (
          <div className="space-y-8">
            {/* 文章结果 */}
            {(type === 'all' || type === 'posts') && (
              <section>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                  文章 ({results.posts.length})
                </h2>
                {results.posts.length === 0 ? (
                  <p className="text-gray-500 dark:text-gray-400">没有找到相关文章</p>
                ) : (
                  <div className="space-y-4">
                    {results.posts.map((post) => (
                      <Link
                        key={post.id}
                        href={`/posts/${post.id}`}
                        className="block bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl shadow-md hover:shadow-xl border border-gray-200/50 dark:border-gray-700/50 p-6 card-hover"
                      >
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                          {post.title}
                        </h3>
                        {post.excerpt && (
                          <p className="text-gray-600 dark:text-gray-400 mb-3">
                            {post.excerpt}
                          </p>
                        )}
                        <p className="text-sm text-gray-500 dark:text-gray-500">
                          {format(new Date(post.createdAt), 'yyyy年MM月dd日', { locale: zhCN })}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* 相册结果 */}
            {(type === 'all' || type === 'albums') && (
              <section>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                  相册 ({results.albums.length})
                </h2>
                {results.albums.length === 0 ? (
                  <p className="text-gray-500 dark:text-gray-400">没有找到相关相册</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {results.albums.map((album) => (
                      <Link
                        key={album.id}
                        href={`/albums/${album.id}`}
                        className="block bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl shadow-md hover:shadow-xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden card-hover"
                      >
                        <div className="relative aspect-video bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30">
                          {album.coverImage ? (
                            <Image
                              src={album.coverImage}
                              alt={album.title}
                              fill
                              className="object-cover"
                              unoptimized
                            />
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <svg className="w-16 h-16 text-indigo-400 dark:text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                          )}
                        </div>
                        <div className="p-4">
                          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                            {album.title}
                          </h3>
                          {album.description && (
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">
                              {album.description}
                            </p>
                          )}
                          <p className="text-xs text-gray-500 dark:text-gray-500">
                            {album._count.media} 个文件
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        )}

        {!query && (
          <div className="text-center py-16 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 dark:border-gray-700/50">
            <svg className="w-16 h-16 text-indigo-400 dark:text-indigo-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <p className="text-lg text-gray-600 dark:text-gray-400 font-medium">
              输入关键词开始搜索
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

