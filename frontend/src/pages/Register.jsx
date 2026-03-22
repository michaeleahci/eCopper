import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

const API_URL = 'http://localhost:3001/api'

export default function Register({ setUser }) {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    phone: '',
    address: ''
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      const res = await axios.post(`${API_URL}/auth/register`, formData)
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      setUser(res.data.user)
      navigate('/')
    } catch (err) {
      alert('注册失败: ' + (err.response?.data?.error || err.message))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-white rounded-lg shadow p-8">
        <h2 className="text-2xl font-bold text-center mb-6">注册</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-semibold mb-2">用户名</label>
            <input
              required
              type="text"
              className="w-full border rounded-lg px-4 py-3"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              placeholder="请输入用户名"
            />
          </div>
          <div>
            <label className="block font-semibold mb-2">密码</label>
            <input
              required
              type="password"
              className="w-full border rounded-lg px-4 py-3"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="请输入密码"
            />
          </div>
          <div>
            <label className="block font-semibold mb-2">邮箱</label>
            <input
              type="email"
              className="w-full border rounded-lg px-4 py-3"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="请输入邮箱"
            />
          </div>
          <div>
            <label className="block font-semibold mb-2">电话</label>
            <input
              type="text"
              className="w-full border rounded-lg px-4 py-3"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="请输入电话"
            />
          </div>
          <div>
            <label className="block font-semibold mb-2">地址</label>
            <textarea
              className="w-full border rounded-lg px-4 py-3"
              rows="2"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="请输入地址"
            />
          </div>
          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-copper-600 hover:bg-copper-700 disabled:bg-gray-400 text-white py-3 rounded-lg font-semibold transition"
          >
            {loading ? '注册中...' : '注册'}
          </button>
        </form>
        <div className="mt-6 text-center">
          <p className="text-gray-600">
            已有账号？
            <Link to="/login" className="text-copper-600 hover:text-copper-800 ml-1">
              立即登录
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
