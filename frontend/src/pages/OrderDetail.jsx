import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import axios from 'axios'

const API_URL = 'http://localhost:3001/api'

const statusMap = {
  pending: { text: '待处理', color: 'bg-yellow-100 text-yellow-800' },
  processing: { text: '处理中', color: 'bg-blue-100 text-blue-800' },
  shipped: { text: '已发货', color: 'bg-purple-100 text-purple-800' },
  completed: { text: '已完成', color: 'bg-green-100 text-green-800' },
  cancelled: { text: '已取消', color: 'bg-red-100 text-red-800' }
}

export default function OrderDetail({ user }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    fetchOrder()
  }, [user, id])

  const fetchOrder = async () => {
    try {
      const token = localStorage.getItem('token')
      const res = await axios.get(`${API_URL}/orders/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setOrder(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  if (!user) return null
  if (!order) return <div className="text-center py-12">加载中...</div>

  return (
    <div>
      <button onClick={() => navigate(-1)} className="text-copper-600 hover:text-copper-800 mb-6">
        ← 返回订单列表
      </button>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">订单 #{order.id}</h1>
            <p className="text-gray-500">{new Date(order.created_at).toLocaleString()}</p>
          </div>
          <span className={`px-4 py-2 rounded-full text-lg font-semibold ${statusMap[order.status]?.color || 'bg-gray-100 text-gray-800'}`}>
            {statusMap[order.status]?.text || order.status}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <h3 className="font-semibold mb-2">收货地址</h3>
            <p className="text-gray-600">{order.shipping_address}</p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">联系方式</h3>
            <p className="text-gray-600">{order.contact_info}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-bold mb-4">商品清单</h2>
        <div className="space-y-4">
          {order.items?.map(item => (
            <div key={item.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="w-20 h-20 bg-gradient-to-br from-copper-100 to-copper-200 rounded flex items-center justify-center flex-shrink-0">
                <span className="text-3xl">🔩</span>
              </div>
              <div className="flex-1">
                <div className="font-semibold text-lg">{item.name}</div>
                <div className="text-gray-600">¥{item.price.toFixed(2)}/kg × {item.quantity}kg</div>
              </div>
              <div className="font-bold text-xl">¥{(item.price * item.quantity).toFixed(2)}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="max-w-md ml-auto">
          <div className="space-y-3">
            <div className="flex justify-between text-lg">
              <span className="text-gray-600">商品金额</span>
              <span>¥{order.total_amount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg">
              <span className="text-gray-600">运费</span>
              <span className="text-green-600">免运费</span>
            </div>
            <div className="border-t pt-3 flex justify-between font-bold text-2xl">
              <span>应付金额</span>
              <span className="text-copper-600">¥{order.total_amount.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
