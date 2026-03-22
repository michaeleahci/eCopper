import { Link } from 'react-router-dom'

export default function Header({ user, cartCount, logout }) {
  return (
    <header className="bg-gradient-to-r from-copper-700 to-copper-800 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="text-2xl font-bold flex items-center gap-2">
            <span className="text-3xl">🔩</span>
            <span>铜材商城</span>
          </Link>
          
          <nav className="flex items-center gap-6">
            <Link to="/" className="hover:text-copper-200 transition">首页</Link>
            {user ? (
              <>
                <Link to="/orders" className="hover:text-copper-200 transition">我的订单</Link>
                <Link to="/cart" className="hover:text-copper-200 transition relative">
                  购物车
                  {cartCount > 0 && (
                    <span className="absolute -top-2 -right-4 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Link>
                <span className="text-copper-200">欢迎, {user.username}</span>
                <button onClick={logout} className="bg-copper-600 hover:bg-copper-500 px-4 py-2 rounded transition">
                  退出
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:text-copper-200 transition">登录</Link>
                <Link to="/register" className="bg-copper-600 hover:bg-copper-500 px-4 py-2 rounded transition">
                  注册
                </Link>
                <Link to="/cart" className="hover:text-copper-200 transition relative">
                  购物车
                  {cartCount > 0 && (
                    <span className="absolute -top-2 -right-4 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  )
}
