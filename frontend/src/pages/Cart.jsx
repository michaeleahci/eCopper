import { Link } from 'react-router-dom'

export default function Cart({ cart, updateQuantity }) {
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  if (cart.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-12 text-center">
        <div className="text-6xl mb-4">🛒</div>
        <h2 className="text-2xl font-bold mb-4">购物车是空的</h2>
        <p className="text-gray-600 mb-8">快去挑选心仪的铜产品吧！</p>
        <Link to="/" className="bg-copper-600 hover:bg-copper-700 text-white px-8 py-3 rounded-lg inline-block transition">
          去购物
        </Link>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b">
            <h2 className="text-2xl font-bold">购物车</h2>
          </div>
          {cart.map(item => (
            <div key={item.id} className="p-6 border-b flex items-center gap-6">
              <div className="w-24 h-24 bg-gradient-to-br from-copper-100 to-copper-200 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-4xl">🔩</span>
              </div>
              <div className="flex-1">
                <Link to={`/product/${item.id}`} className="text-lg font-semibold hover:text-copper-600">
                  {item.name}
                </Link>
                <div className="text-copper-600 font-bold text-xl mt-1">¥{item.price.toFixed(2)}/kg</div>
              </div>
              <div className="flex items-center border rounded-lg">
                <button 
                  className="px-3 py-2 hover:bg-gray-100"
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                >-</button>
                <span className="px-4 py-2">{item.quantity}</span>
                <button 
                  className="px-3 py-2 hover:bg-gray-100"
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                >+</button>
              </div>
              <div className="text-right">
                <div className="font-bold text-xl">¥{(item.price * item.quantity).toFixed(2)}</div>
                <button 
                  className="text-red-500 text-sm hover:underline mt-1"
                  onClick={() => updateQuantity(item.id, 0)}
                >
                  删除
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="bg-white rounded-lg shadow p-6 sticky top-8">
          <h3 className="text-xl font-bold mb-4">订单摘要</h3>
          <div className="space-y-3 mb-6">
            <div className="flex justify-between">
              <span className="text-gray-600">商品小计</span>
              <span>¥{total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">运费</span>
              <span className="text-green-600">免运费</span>
            </div>
            <div className="border-t pt-3 flex justify-between font-bold text-xl">
              <span>合计</span>
              <span className="text-copper-600">¥{total.toFixed(2)}</span>
            </div>
          </div>
          <Link to="/checkout" className="w-full bg-copper-600 hover:bg-copper-700 text-white py-3 rounded-lg font-semibold text-center block transition">
            去结算
          </Link>
          <Link to="/" className="w-full text-center text-copper-600 hover:text-copper-800 py-3 block">
            继续购物
          </Link>
        </div>
      </div>
    </div>
  )
}
