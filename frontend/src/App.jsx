import { useState, useEffect } from 'react'
import axios from 'axios'
import { 
  Zap, 
  Search, 
  SlidersHorizontal, 
  X, 
  RotateCcw, 
  ExternalLink, 
  Calendar, 
  User, 
  AlertTriangle, 
  Newspaper,
  Loader2
} from 'lucide-react'

const API_BASE_URL = 'http://localhost:8000'

function App() {
  // Filters & State
  const [sources, setSources] = useState([])
  const [tags, setTags] = useState([])
  const [articles, setArticles] = useState([])
  const [totalCount, setTotalCount] = useState(0)
  
  // Selected Filter States
  const [selectedSource, setSelectedSource] = useState('')
  const [selectedTag, setSelectedTag] = useState('')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [limit, setLimit] = useState(10)
  
  // UX States
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [syncing, setSyncing] = useState(false)

  // Fetch sources and tags on mount
  useEffect(() => {
    fetchMetadata()
    fetchArticles({}, true) // initial load
  }, [])

  const fetchMetadata = async () => {
    try {
      const [sourcesRes, tagsRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/news/sources`),
        axios.get(`${API_BASE_URL}/news/tags`)
      ])
      setSources(sourcesRes.data)
      setTags(tagsRes.data)
    } catch (err) {
      console.error('Failed to fetch metadata:', err)
    }
  }

  const fetchArticles = async (overrideParams = {}) => {
    setLoading(true)
    setError(null)
    
    const params = {
      source: overrideParams.source !== undefined ? overrideParams.source : selectedSource,
      tag: overrideParams.tag !== undefined ? overrideParams.tag : selectedTag,
      search: overrideParams.search !== undefined ? overrideParams.search : searchKeyword,
      limit: overrideParams.limit !== undefined ? overrideParams.limit : limit
    }

    if (!params.source) delete params.source
    if (!params.tag) delete params.tag
    if (!params.search) delete params.search

    try {
      const res = await axios.get(`${API_BASE_URL}/news`, { params })
      setArticles(res.data.articles)
      setTotalCount(res.data.count)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to fetch articles. Please check if the backend API is running.')
      setArticles([])
      setTotalCount(0)
    } finally {
      setLoading(false)
    }
  }

  // Triggered from search input on change or Enter key
  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault()
    fetchArticles()
  }

  const handleApplyFilters = (e) => {
    if (e) e.preventDefault()
    setIsSidebarOpen(false)
    fetchArticles()
  }

  const handleClearFilters = () => {
    setSelectedSource('')
    setSelectedTag('')
    setSearchKeyword('')
    setLimit(10)
    setIsSidebarOpen(false)
    fetchArticles({
      source: '',
      tag: '',
      search: '',
      limit: 10
    })
  }

  const handleTagClick = (tag) => {
    const cleanedTag = tag.trim()
    setSelectedTag(cleanedTag)
    fetchArticles({ tag: cleanedTag })
  }

  const handleSyncNews = async () => {
    setSyncing(true)
    setError(null)
    try {
      await axios.post(`${API_BASE_URL}/news/sync`)
      await Promise.all([
        fetchMetadata(),
        fetchArticles()
      ])
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to fetch and enrich news. Please check your internet, API keys, or if the server logs reveal a NewsAPI/Groq error.')
    } finally {
      setSyncing(false)
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Unknown date'
    try {
      const date = new Date(dateStr)
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    } catch (e) {
      return dateStr
    }
  }

  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-serif selection:bg-[#ffb300] selection:text-black">
      
      {/* Header */}
      <header className="border-b border-zinc-900 bg-black/90 backdrop-blur-md sticky top-0 px-4 py-4 z-30">
        <div className="w-full flex items-center justify-between gap-6">
          
          {/* Logo - Absolute Left */}
          <div className="flex items-center gap-3">
            <Zap className="w-6 h-6 text-[#ffb300] fill-[#ffb300]" />
            <span className="text-3xl font-extrabold tracking-wide text-white" style={{ fontFamily: "'Playfair Display', serif" }}>
              NewsFetch
            </span>
          </div>

          {/* Search Box - Glassy, Middle-Right */}
          <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md mx-auto hidden sm:block">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input 
                type="text" 
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="Search articles..."
                className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-[#ffb300] rounded-none py-2 pl-10 pr-4 text-sm text-white placeholder-zinc-500 focus:outline-none transition-colors"
              />
            </div>
          </form>

          {/* Actions - Sync & Filter */}
          <div className="flex items-center gap-3">
            {/* Sync News Button */}
            <button 
              type="button"
              disabled={syncing}
              onClick={handleSyncNews}
              className="flex items-center gap-2 border border-zinc-800 hover:border-[#ffb300] bg-black text-xs uppercase tracking-widest px-4 py-2 text-zinc-300 hover:text-white transition-all cursor-pointer rounded-none font-sans disabled:opacity-50"
            >
              {syncing ? (
                <Loader2 className="w-4 h-4 text-[#ffb300] animate-spin" />
              ) : (
                <Zap className="w-4 h-4 text-[#ffb300]" />
              )}
              <span>{syncing ? 'Syncing...' : 'Sync News'}</span>
            </button>

            {/* Sidebar Trigger Button */}
            <button 
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              className="flex items-center gap-2 border border-zinc-800 hover:border-[#ffb300] bg-black text-xs uppercase tracking-widest px-4 py-2 text-zinc-300 hover:text-white transition-all cursor-pointer rounded-none font-sans"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#ffb300]" />
              <span>Filter</span>
            </button>
          </div>
        </div>

        {/* Mobile Search Row */}
        <form onSubmit={handleSearchSubmit} className="mt-3 block sm:hidden">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input 
              type="text" 
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="Search articles..."
              className="w-full bg-white/5 border border-white/10 rounded-none py-2 pl-10 pr-4 text-sm text-white placeholder-zinc-500 focus:outline-none transition-colors focus:border-[#ffb300]"
            />
          </div>
        </form>
      </header>

      {/* Filter Sidebar overlay */}
      {isSidebarOpen && (
        <div 
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/80 backdrop-blur-xs z-40 transition-opacity"
        />
      )}

      {/* Filter Sidebar */}
      <aside className={`fixed top-0 right-0 h-full w-80 bg-zinc-950 border-l border-zinc-900 z-50 p-6 flex flex-col gap-6 transform transition-transform duration-300 ease-in-out font-sans ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
          <h2 className="text-sm font-bold tracking-widest uppercase text-white flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#ffb300]" />
            Filters
          </h2>
          <button 
            type="button"
            onClick={() => setIsSidebarOpen(false)}
            className="text-zinc-500 hover:text-white cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Form */}
        <form onSubmit={handleApplyFilters} className="flex flex-col gap-5 flex-1">
          {/* Source Dropdown */}
          <div className="flex flex-col gap-2">
            <label htmlFor="sidebar-source" className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">Source</label>
            <select 
              id="sidebar-source"
              value={selectedSource}
              onChange={(e) => setSelectedSource(e.target.value)}
              className="w-full bg-black border border-zinc-900 text-sm text-white py-2 px-3 focus:outline-none focus:border-[#ffb300] rounded-none cursor-pointer"
            >
              <option value="">All Sources</option>
              {sources.map((src) => (
                <option key={src} value={src}>{src}</option>
              ))}
            </select>
          </div>

          {/* Tag Dropdown */}
          <div className="flex flex-col gap-2">
            <label htmlFor="sidebar-tag" className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">Tag</label>
            <select 
              id="sidebar-tag"
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="w-full bg-black border border-zinc-900 text-sm text-white py-2 px-3 focus:outline-none focus:border-[#ffb300] rounded-none cursor-pointer"
            >
              <option value="">All Tags</option>
              {tags.map((tg) => (
                <option key={tg} value={tg}>{tg}</option>
              ))}
            </select>
          </div>

          {/* Limit Input */}
          <div className="flex flex-col gap-2">
            <label htmlFor="sidebar-limit" className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">Articles Limit</label>
            <input 
              type="number" 
              id="sidebar-limit"
              min="1"
              max="100"
              value={limit}
              onChange={(e) => setLimit(parseInt(e.target.value) || 10)}
              className="w-full bg-black border border-zinc-900 text-sm text-white py-2 px-3 focus:outline-none focus:border-[#ffb300] rounded-none"
            />
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3 mt-auto">
            <button 
              type="submit"
              className="w-full bg-[#ffb300] hover:bg-yellow-500 text-black font-bold uppercase tracking-wider text-xs py-3 rounded-none transition-all cursor-pointer text-center"
            >
              Apply Filters
            </button>
            <button 
              type="button"
              onClick={handleClearFilters}
              className="w-full bg-transparent hover:bg-zinc-900 border border-zinc-850 hover:border-zinc-800 text-zinc-400 hover:text-white font-bold uppercase tracking-wider text-xs py-3 rounded-none transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Reset All
            </button>
          </div>
        </form>
      </aside>

      {/* Main Grid Content */}
      <main className="w-full flex-1 p-0">
        
        {/* Loading / Error States */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <Loader2 className="w-8 h-8 text-[#ffb300] animate-spin" />
            <p className="text-zinc-500 uppercase tracking-widest text-xs font-sans">Loading Articles</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center text-center py-24 px-6 border border-zinc-900 m-6 gap-4 bg-zinc-950/20">
            <AlertTriangle className="w-10 h-10 text-[#ffb300]" />
            <h3 className="text-lg font-bold text-white uppercase tracking-wider font-sans">Database Connection Error</h3>
            <p className="text-zinc-400 max-w-md text-sm">{error}</p>
            <button 
              onClick={() => fetchArticles()}
              className="bg-transparent hover:bg-[#ffb300] hover:text-black border border-[#ffb300] text-[#ffb300] font-sans text-xs uppercase tracking-widest px-6 py-2.5 transition-all cursor-pointer rounded-none"
            >
              Retry Connection
            </button>
          </div>
        ) : articles.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-32 gap-4 border border-zinc-900 m-6">
            <Newspaper className="w-8 h-8 text-zinc-650" />
            <h3 className="text-sm uppercase tracking-widest font-sans font-bold">No articles found</h3>
            <p className="text-zinc-500 max-w-sm text-xs font-sans">
              No results match your search keywords or filter dropdowns.
            </p>
            <button 
              onClick={handleClearFilters}
              className="bg-zinc-900 hover:bg-[#ffb300] hover:text-black text-zinc-300 px-5 py-2 text-xs uppercase tracking-widest font-sans transition-all cursor-pointer rounded-none"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          /* Cards Grid: zero-gap, borders touched together */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-t border-l border-zinc-900">
            {articles.map((article, index) => (
              <article 
                key={article.id}
                style={{ animationDelay: `${index * 30}ms` }}
                className="group bg-black border-r border-b border-zinc-900 p-6 md:p-8 flex flex-col justify-between transition-all duration-300 animate-fade-in opacity-0"
              >
                <div>
                  {/* Source & Date Info */}
                  <div className="flex items-center justify-between gap-2 mb-4 font-sans text-xs">
                    <span className="text-[#ffb300] tracking-widest uppercase font-black text-[10px]">
                      {article.source || 'News'}
                    </span>
                    <span className="text-zinc-500 font-mono text-[10px]">
                      {formatDate(article.published_at)}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg md:text-xl font-bold text-white group-hover:text-[#ffb300] leading-snug tracking-tight mb-4 transition-colors">
                    {article.title}
                  </h3>

                  {/* Article Description (if no summary) */}
                  {!article.summary && article.description && (
                    <p className="text-sm text-zinc-405 leading-relaxed mb-6 font-sans">
                      {article.description}
                    </p>
                  )}

                  {/* AI Summary Section - Strict square style */}
                  {article.summary && (
                    <div className="bg-zinc-950/80 border-l border-[#ffb300]/80 p-4 mb-6 relative">
                      <div className="text-[9px] font-bold text-[#ffb300] uppercase tracking-widest mb-1.5 font-sans select-none">
                        ✦ AI Summary
                      </div>
                      <p className="text-xs text-zinc-300 leading-relaxed italic">
                        {article.summary}
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  {/* Tags Badges - Clickable & Square */}
                  {article.tags && (
                    <div className="flex flex-wrap gap-1.5 mb-6 font-sans">
                      {article.tags.split(',').map((tag, i) => (
                        <button 
                          key={i}
                          type="button"
                          onClick={() => handleTagClick(tag)}
                          className="text-[9px] bg-zinc-955 border border-zinc-900 hover:border-[#ffb300] text-zinc-500 hover:text-white px-2 py-0.5 transition-all cursor-pointer rounded-none uppercase tracking-wide"
                        >
                          {tag.trim()}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Author + External Link */}
                  <div className="flex items-center justify-between gap-4 border-t border-zinc-900 pt-4 mt-auto font-sans text-xs">
                    <div className="flex items-center gap-1.5 text-zinc-500 truncate max-w-[140px]" title={article.author}>
                      <User className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="truncate">{article.author || 'Staff Writer'}</span>
                    </div>
                    <a 
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-[#ffb300] hover:text-yellow-405 font-bold uppercase tracking-wider text-[11px] transition-colors"
                    >
                      <span>Read</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

              </article>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 bg-black py-8 text-center text-xs text-zinc-600 font-sans tracking-wide">
        <p>© 2026 NewsFetch. Powered by Llama-4 AI and Groq API. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default App
