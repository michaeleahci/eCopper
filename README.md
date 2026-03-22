# 铜材商城 - 铜加工厂网店前台和后台管理系统

一个完整的铜加工厂电商平台，包含前台商城和后台管理系统。

## 技术栈

### 后端
- Node.js + Express
- SQLite3 数据库
- JWT 身份认证
- CORS 跨域支持

### 前台商城
- React 18
- React Router 6
- Tailwind CSS
- Axios

### 后台管理
- React 18
- React Router 6
- Ant Design 5
- Axios

## 项目结构

```
eCopper/
├── api/                 # 后端API服务
│   ├── server.js        # 主服务器文件
│   ├── package.json
│   └── uploads/         # 上传文件目录
├── frontend/            # 前台商城
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
├── admin/               # 后台管理系统
│   ├── src/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── package.json         # 根目录配置文件
```

## 快速开始

### 1. 安装所有依赖

```bash
npm run install:all
```

或者分别安装：

```bash
# 安装后端依赖
cd api
npm install

# 安装前台依赖
cd ../frontend
npm install

# 安装后台依赖
cd ../admin
npm install
```

### 2. 启动服务

你需要打开三个终端窗口分别运行：

#### 终端 1 - 启动后端API
```bash
cd api
npm run dev
```
API服务将在 http://localhost:3001 运行

#### 终端 2 - 启动前台商城
```bash
cd frontend
npm run dev
```
前台商城将在 http://localhost:3002 运行

#### 终端 3 - 启动后台管理
```bash
cd admin
npm run dev
```
后台管理将在 http://localhost:3003 运行

## 功能特性

### 前台商城
- 🏠 首页展示和产品搜索
- 📦 产品分类浏览
- 🔍 产品详情页
- 🛒 购物车功能
- 📝 用户注册和登录
- 📋 订单管理
- 🚚 订单查看

### 后台管理系统
- 📊 数据仪表盘（统计概览）
- 🛍️ 产品管理（增删改查）
- 📁 分类管理（增删改查）
- 📦 订单管理（状态更新、详情查看）
- 🔐 管理员身份认证

## 默认账号

### 管理员账号
- 用户名: `admin`
- 密码: `admin123`

### 测试用户
可以通过前台注册页面自行注册新用户。

## 数据库

系统使用SQLite数据库，首次启动时会自动创建：
- `ecopper.db` - 主数据库文件

数据库会自动初始化：
- 默认管理员账号
- 5个产品分类
- 5个示例产品

## API接口

### 公共接口
- `GET /api/categories` - 获取所有分类
- `GET /api/products` - 获取产品列表
- `GET /api/products/:id` - 获取产品详情
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录

### 需要认证的接口
- `POST /api/orders` - 创建订单
- `GET /api/orders` - 获取订单列表
- `GET /api/orders/:id` - 获取订单详情

### 管理员接口
- `GET /api/admin/stats` - 获取统计数据
- `GET /api/admin/products` - 获取所有产品
- `POST /api/admin/products` - 创建产品
- `PUT /api/admin/products/:id` - 更新产品
- `DELETE /api/admin/products/:id` - 删除产品
- `GET /api/admin/categories` - 获取所有分类
- `POST /api/admin/categories` - 创建分类
- `PUT /api/admin/categories/:id` - 更新分类
- `DELETE /api/admin/categories/:id` - 删除分类
- `PUT /api/admin/orders/:id/status` - 更新订单状态

## 开发说明

### 端口配置
- API: 3001
- 前台: 3002
- 后台: 3003

如需修改端口，请编辑对应目录下的配置文件。

### 图片上传
图片上传功能已预留接口，可进一步开发。当前使用占位图标。

## 许可证

MIT
