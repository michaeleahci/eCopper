import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'

const API_URL = 'http://localhost:3001/api'

export default function ProductDetail({ addToCart }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [specs, setSpecs] = useState({})

  useEffect(() => {
    fetchProduct()
  }, [id])

  const fetchProduct = async () => {
    try {
      const res = await axios.get(`${API_URL}/products/${id}`)
      setProduct(res.data)
      if (res.data.specifications) {
        setSpecs(JSON.parse(res.data.specifications))
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleAddToCart = () => {
    addToCart(product, quantity)
    navigate('/cart')
  }

  if (!product) return <div className="text-center py-12">加载中...</div>

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <button onClick={() => navigate(-1)} className="text-copper-600 hover:text-copper-800 mb-6">
        ← 返回
      </button>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <div className="h-96 bg-gradient-to-br from-copper-100 to-copper-200 rounded-lg flex items-center justify-center">
            <span className="text-9xl">🔩</span>
          </div>
        </div>
        
        <div>
          <div className="text-sm text-copper-600 mb-2">{product.category_name}</div>
          <h1 className="text-3xl font-bold mb-4">{product.name}</h1>
          <div className="text-4xl font-bold text-copper-600 mb-6">¥{product.price.toFixed(2)}/kg</div>
          <p className="text-gray-600 mb-6">{product.description}</p>
          
          <div className="mb-6">
            <div className="text-lg font-semibold mb-3">产品规格</div>
            <div className="bg-gray-50 rounded-lg p-4">
              {Object.entries(specs).map(([key, value]) => (
                <div key={key} className="flex justify-between py-2 border-b last:border-b-0">
                  <span className="text-gray-600">{key}</span>
                  <span className="font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <div className="text-lg font-semibold mb-3">库存: {product.stock} kg</div>
            <div className="flex items-center gap-4">
              <div className="flex items-center border rounded-lg">
                <button 
                  className="px-4 py-2 hover:bg-gray-100"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >-</button>
                <span className="px-6 py-2">{quantity}</span>
                <button 
                  className="px-4 py-2 hover:bg-gray-100"
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                >+</button>
              </div>
              <div className="text-gray-600">kg</div>
            </div>
          </div>

          <div className="flex gap-4">
            <button 
              className="flex-1 bg-copper-600 hover:bg-copper-700 text-white py-3 rounded-lg font-semibold transition"
              onClick={handleAddToCart}
            >
              加入购物车
            </button>
            <button className="flex-1 border-2 border-copper-600 text-copper-600 hover:bg-copper-50 py-3 rounded-lg font-semibold transition">
              立即购买
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
