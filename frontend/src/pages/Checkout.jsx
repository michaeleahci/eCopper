import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'

const API_URL = 'http://localhost:3001/api'

export default function Checkout({ cart, user, clearCart }) {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    shipping_address: '',
    contact_info: ''
  })

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  if (cart.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-12 text-center">
        <h2 className="text-2xl font-bold mb-4">购物车是空的</h2>
        <Link to="/" className="text-copper-600 hover:text-copper-800">去购物</Link>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="bg-white rounded-lg shadow p-12 text-center">
        <h2 className="text-2xl font-bold mb-4">请先登录</h2>
        <Link to="/login" className="bg-copper-600 hover:bg-copper-700 text-white px-8 py-3 rounded-lg inline-block transition">
          去登录
        </Link>
      </div>
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      const token = localStorage.getItem('token')
      await axios.post(`${API_URL}/orders`, {
        items: cart.map(item => ({
          product_id: item.id,
          quantity: item.quantity,
          price: item.price
        })),
        total_amount: total,
        shipping_address: formData.shipping_address,
        contact_info: formData.contact_info
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      clearCart()
      navigate('/orders')
    } catch (err) {
      alert('下单失败: ' + (err.response?.data?.error || err.message))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-6">确认订单</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block font-semibold mb-2">收货地址</label>
              <textarea
                required
                className="w-full border rounded-lg px-4 py-3"
                rows="3"
                value={formData.shipping_address}
                onChange={(e) => setFormData({ ...formData, shipping_address: e.target.value })}
                placeholder="请输入详细的收货地址"
              />
            </div>
            
            <div>
              <label className="block font-semibold mb-2">联系方式</label>
              <input
                required
                type="text"
                className="w-full border rounded-lg px-4 py-3"
                value={formData.contact_info}
                onChange={(e) => setFormData({ ...formData, contact_info: e.target.value })}
                placeholder="姓名 + 电话"
              />
            </div>

            <div>
              <h3 className="font-semibold mb-3">商品清单</h3>
              <div className="space-y-3">
                {cart.map(item => (
                  <div key={item.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                    <div className="w-16 h-16 bg-gradient-to-br from-copper-100 to-copper-200 rounded flex items-center justify-center">
                      <span className="text-2xl">🔩</span>
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold">{item.name}</div>
                      <div className="text-gray-600">¥{item.price.toFixed(2)}/kg × {item.quantity}kg</div>
                    </div>
                    <div className="font-bold">¥{(item.price * item.quantity).toFixed(2)}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Link to="/cart" className="flex-1 border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-semibold text-center hover:bg-gray-50">
                返回购物车
              </Link>
              <button 
                type="submit"
                disabled={loading}
                className="flex-1 bg-copper-600 hover:bg-copper-700 disabled:bg-gray-400 text-white py-3 rounded-lg font-semibold transition"
              >
                {loading ? '提交中...' : '提交订单'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div>
        <div className="bg-white rounded-lg shadow p-6 sticky top-8">
          <h3 className="text-xl font-bold mb-4">订单金额</h3>
          <div className="space-y-3 mb-6">
            <div className="flex justify-between">
              <span className="text-gray-600">商品金额</span>
              <span>¥{total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">运费</span>
              <span className="text-green-600">免运费</span>
            </div>
            <div className="border-t pt-3 flex justify-between font-bold text-xl">
              <span>应付金额</span>
              <span className="text-copper-600">¥{total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
