import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

const API_URL = 'http://localhost:3001/api'

const statusMap = {
  pending: { text: '待处理', color: 'bg-yellow-100 text-yellow-800' },
  processing: { text: '处理中', color: 'bg-blue-100 text-blue-800' },
  shipped: { text: '已发货', color: 'bg-purple-100 text-purple-800' },
  completed: { text: '已完成', color: 'bg-green-100 text-green-800' },
  cancelled: { text: '已取消', color: 'bg-red-100 text-red-800' }
}

export default function Orders({ user }) {
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    fetchOrders()
  }, [user])

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token')
      const res = await axios.get(`${API_URL}/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setOrders(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  if (!user) return null

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">我的订单</h1>
      
      {orders.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <div className="text-6xl mb-4">📦</div>
          <h2 className="text-2xl font-bold mb-4">暂无订单</h2>
          <Link to="/" className="text-copper-600 hover:text-copper-800">去购物</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-gray-600">订单号: </span>
                  <span className="font-semibold">#{order.id}</span>
                  <span className="text-gray-400 ml-4">{new Date(order.created_at).toLocaleString()}</span>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm ${statusMap[order.status]?.color || 'bg-gray-100 text-gray-800'}`}>
                  {statusMap[order.status]?.text || order.status}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="text-gray-600">
                  总金额: <span className="text-xl font-bold text-copper-600">¥{order.total_amount.toFixed(2)}</span>
                </div>
                <Link 
                  to={`/orders/${order.id}`}
                  className="bg-copper-600 hover:bg-copper-700 text-white px-6 py-2 rounded-lg transition"
                >
                  查看详情
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
