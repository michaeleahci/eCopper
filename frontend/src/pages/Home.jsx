import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

const API_URL = 'http://localhost:3001/api'

export default function Home({ addToCart }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetchCategories()
    fetchProducts()
  }, [selectedCategory, search])

  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${API_URL}/categories`)
      setCategories(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  const fetchProducts = async () => {
    try {
      const params = {}
      if (selectedCategory) params.category_id = selectedCategory
      if (search) params.search = search
      const res = await axios.get(`${API_URL}/products`, { params })
      setProducts(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div>
      <div className="bg-gradient-to-r from-copper-600 to-copper-700 text-white py-16 rounded-xl mb-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">专业铜材供应商</h1>
          <p className="text-xl text-copper-100 mb-8">高品质铜管、铜板、铜棒等各类铜产品</p>
          <div className="max-w-xl mx-auto">
            <input
              type="text"
              placeholder="搜索铜产品..."
              className="w-full px-6 py-3 rounded-lg text-gray-800"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="flex gap-6">
        <div className="w-64 flex-shrink-0">
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="font-bold text-lg mb-4">产品分类</h3>
            <div className="space-y-2">
              <button
                className={`w-full text-left px-3 py-2 rounded ${!selectedCategory ? 'bg-copper-100 text-copper-800' : 'hover:bg-gray-100'}`}
                onClick={() => setSelectedCategory('')}
              >
                全部产品
              </button>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  className={`w-full text-left px-3 py-2 rounded ${selectedCategory === String(cat.id) ? 'bg-copper-100 text-copper-800' : 'hover:bg-gray-100'}`}
                  onClick={() => setSelectedCategory(String(cat.id))}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map(product => (
              <div key={product.id} className="bg-white rounded-lg shadow hover:shadow-lg transition">
                <Link to={`/product/${product.id}`}>
                  <div className="h-48 bg-gradient-to-br from-copper-100 to-copper-200 rounded-t-lg flex items-center justify-center">
                    <span className="text-6xl">🔩</span>
                  </div>
                </Link>
                <div className="p-4">
                  <Link to={`/product/${product.id}`}>
                    <h3 className="font-bold text-lg mb-2 hover:text-copper-600">{product.name}</h3>
                  </Link>
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-copper-600">¥{product.price.toFixed(2)}/kg</span>
                    <button
                      className="bg-copper-600 hover:bg-copper-700 text-white px-4 py-2 rounded-lg transition"
                      onClick={() => addToCart(product)}
                    >
                      加入购物车
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {products.length === 0 && (
            <div className="text-center py-12 text-gray-500">
            <p className="text-xl">暂无产品</p>
          </div>
          )}
        </div>
      </div>
    </div>
  )
}
