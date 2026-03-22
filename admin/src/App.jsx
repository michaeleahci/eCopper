import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import { Layout, Menu } from 'antd'
import { 
  DashboardOutlined, 
  ShoppingOutlined, 
  FolderOutlined, 
  ShoppingCartOutlined,
  LogoutOutlined 
} from '@ant-design/icons'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import Categories from './pages/Categories'
import Orders from './pages/Orders'

const { Header, Sider, Content } = Layout

const API_URL = 'http://localhost:3001/api'

function AppContent({ user, logout }) {
  const location = useLocation()
  const navigate = useNavigate()
  
  const menuItems = [
    { key: '/', icon: <DashboardOutlined />, label: '仪表盘' },
    { key: '/products', icon: <ShoppingOutlined />, label: '产品管理' },
    { key: '/categories', icon: <FolderOutlined />, label: '分类管理' },
    { key: '/orders', icon: <ShoppingCartOutlined />, label: '订单管理' }
  ]

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider theme="dark">
        <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 18, fontWeight: 'bold' }}>
          🔩 铜材商城
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => {
            navigate(key)
          }}
        />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
          <span style={{ marginRight: 16 }}>欢迎, {user.username}</span>
          <button onClick={logout} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#1890ff' }}>
            <LogoutOutlined /> 退出
          </button>
        </Header>
        <Content style={{ margin: '24px 16px', padding: 24, background: '#fff', minHeight: 280 }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/orders" element={<Orders />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  )
}

function App() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const savedUser = localStorage.getItem('adminUser')
    const savedToken = localStorage.getItem('adminToken')
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser))
    }
  }, [])

  const logout = () => {
    setUser(null)
    localStorage.removeItem('adminUser')
    localStorage.removeItem('adminToken')
  }

  if (!user) {
    return <Login setUser={setUser} />
  }

  return (
    <Router>
      <AppContent user={user} logout={logout} />
    </Router>
  )
}

export default App
export { API_URL }
