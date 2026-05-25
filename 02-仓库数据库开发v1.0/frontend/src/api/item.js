import request from '@/api/index'

export const getItemList = (params) => {
  return request.get('/item', { params })
}

export const searchItems = (keyword) => {
  return request.get('/item/search', { params: { keyword } })
}

export const getItemById = (id) => {
  return request.get(`/item/${id}`)
}

export const createItem = (data) => {
  return request.post('/item', data)
}

export const updateItem = (id, data) => {
  return request.put(`/item/${id}`, data)
}

export const deleteItem = (id) => {
  return request.delete(`/item/${id}`)
}

export const getCategories = () => {
  return request.get('/item/categories')
}

export const exportItems = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await fetch('/api/export/items', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    
    if (!response.ok) {
      throw new Error('导出失败')
    }
    
    const blob = await response.blob()
    const contentDisposition = response.headers.get('Content-Disposition')
    let filename = 'items.xlsx'
    if (contentDisposition) {
      const match = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)
      if (match != null && match[1]) {
        filename = decodeURIComponent(match[1].replace(/['"]/g, ''))
      }
    }
    
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  } catch (error) {
    console.error('导出失败:', error)
    throw error
  }
}

export const setItemExchange = (id) => {
  return request.put(`/item/${id}/exchange`)
}

export const removeFromInventory = (id) => {
  return request.put(`/item/${id}/remove-from-inventory`)
}