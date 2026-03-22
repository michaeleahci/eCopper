import { useState, useEffect } from 'react'
import { Table, Button, Modal, Select, message, Space, Tag, Descriptions } from 'antd'
import { EyeOutlined } from '@ant-design/icons'
import axios from 'axios'
import { API_URL } from '../App'

const { Option } = Select

const statusMap = {
  pending: { text: '待处理', color: 'gold' },
  processing: { text: '处理中', color: 'blue' },
  shipped: { text: '已发货', color: 'purple' },
  completed: { text: '已完成', color: 'green' },
  cancelled: { text: '已取消', color: 'red' }
}

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [detailModalVisible, setDetailModalVisible] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState(null)

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('adminToken')
      const res = await axios.get(`${API_URL}/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setOrders(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  const handleViewDetail = async (order) => {
    try {
      const token = localStorage.getItem('adminToken')
      const res = await axios.get(`${API_URL}/orders/${order.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setSelectedOrder(res.data)
      setDetailModalVisible(true)
    } catch (err) {
      message.error('获取订单详情失败')
    }
  }

  const handleStatusChange = async (orderId, status) => {
    try {
      const token = localStorage.getItem('adminToken')
      await axios.put(`${API_URL}/admin/orders/${orderId}/status`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      message.success('状态更新成功')
      fetchOrders()
    } catch (err) {
      message.error('状态更新失败')
    }
  }

  const columns = [
    { title: '订单ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: '用户', dataIndex: 'username', key: 'username' },
    { title: '总金额', dataIndex: 'total_amount', key: 'total_amount', render: (amount) => `¥${amount.toFixed(2)}` },
    { 
      title: '状态', 
      dataIndex: 'status', 
      key: 'status',
      render: (status, record) => (
        <Select
          value={status}
          style={{ width: 120 }}
          onChange={(newStatus) => handleStatusChange(record.id, newStatus)}
        >
          <Option value="pending">待处理</Option>
          <Option value="processing">处理中</Option>
          <Option value="shipped">已发货</Option>
          <Option value="completed">已完成</Option>
          <Option value="cancelled">已取消</Option>
        </Select>
      )
    },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at', render: (date) => new Date(date).toLocaleString() },
    { 
      title: '操作', 
      key: 'action', 
      render: (_, record) => (
        <Button icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
          查看详情
        </Button>
      )
    }
  ]

  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>订单管理</h1>
      <Table columns={columns} dataSource={orders} rowKey="id" />

      <Modal
        title="订单详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>
        ]}
        width={800}
      >
        {selectedOrder && (
          <div>
            <Descriptions bordered column={2} style={{ marginBottom: 24 }}>
              <Descriptions.Item label="订单ID">{selectedOrder.id}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={statusMap[selectedOrder.status]?.color || 'default'}>
                  {statusMap[selectedOrder.status]?.text || selectedOrder.status}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="总金额">¥{selectedOrder.total_amount.toFixed(2)}</Descriptions.Item>
              <Descriptions.Item label="创建时间">{new Date(selectedOrder.created_at).toLocaleString()}</Descriptions.Item>
              <Descriptions.Item label="收货地址" span={2}>{selectedOrder.shipping_address}</Descriptions.Item>
              <Descriptions.Item label="联系方式" span={2}>{selectedOrder.contact_info}</Descriptions.Item>
            </Descriptions>

            <h3 style={{ marginBottom: 16 }}>商品清单</h3>
            <Table
              dataSource={selectedOrder.items}
              rowKey="id"
              pagination={false}
              columns={[
                { title: '商品名称', dataIndex: 'name', key: 'name' },
                { title: '单价', dataIndex: 'price', key: 'price', render: (price) => `¥${price.toFixed(2)}/kg` },
                { title: '数量', dataIndex: 'quantity', key: 'quantity', render: (qty) => `${qty}kg` },
                { title: '小计', key: 'subtotal', render: (_, record) => `¥${(record.price * record.quantity).toFixed(2)}` }
              ]}
            />
          </div>
        )}
      </Modal>
    </div>
  )
}
