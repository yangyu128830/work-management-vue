<template>
  <div class="exception-container">
    <header class="dashboard-header">
      <div class="container flex-between">
        <h1>异常打卡申请</h1>
        <div class="user-info">
          <span>{{ currentUser.name }}</span>
          <button class="btn btn-primary" @click="handleLogout">退出登录</button>
        </div>
      </div>
    </header>
    
    <main class="container">
      <div class="card application-form-card">
        <h2 class="card-title">提交申请</h2>
        <form class="application-form" @submit.prevent="handleSubmit">
          <div class="form-group">
            <label class="form-label">申请类型</label>
            <select class="form-input" v-model="form.type" required>
              <option value="">请选择申请类型</option>
              <option value="late">迟到</option>
              <option value="early">早退</option>
              <option value="leave">请假</option>
            </select>
          </div>
          
          <div class="form-group" v-if="form.type">
            <label class="form-label">日期</label>
            <input
              type="date"
              class="form-input"
              v-model="form.date"
              required
              :max="today"
            />
          </div>
          
          <div class="form-group" v-if="form.type === 'leave'">
            <label class="form-label">请假时长</label>
            <select class="form-input" v-model="form.duration" required>
              <option value="">请选择请假时长</option>
              <option value="0.5">半天</option>
              <option value="1">1天</option>
              <option value="2">2天</option>
              <option value="3">3天</option>
              <option value="5">5天</option>
              <option value="7">7天</option>
            </select>
          </div>
          
          <div class="form-group">
            <label class="form-label">原因</label>
            <textarea
              class="form-input"
              v-model="form.reason"
              placeholder="请输入申请原因"
              rows="5"
              required
            ></textarea>
          </div>
          
          <div class="form-group">
            <label class="form-label">上传证明图片</label>
            <div class="file-upload">
              <input
                type="file"
                id="fileInput"
                accept="image/*"
                @change="handleFileUpload"
              />
              <label for="fileInput" class="file-upload-label">
                <span v-if="selectedFile">已选择：{{ selectedFile.name }}</span>
                <span v-else>点击选择图片</span>
              </label>
            </div>
          </div>
          
          <button type="submit" class="btn btn-primary btn-block">提交申请</button>
        </form>
      </div>
      
      <div class="card application-list-card">
        <h2 class="card-title">申请历史</h2>
        <div class="application-list" v-if="applications.length > 0">
          <div class="application-item" v-for="app in applications" :key="app.id">
            <div class="application-info">
              <div class="application-header">
                <div class="application-type" :class="app.type">
                  {{ getTypeText(app.type) }}
                </div>
                <div class="application-status" :class="app.status">
                  {{ getStatusText(app.status) }}
                </div>
              </div>
              <div class="application-details">
                <p>日期：{{ app.date }}</p>
                <p>原因：{{ app.reason }}</p>
                <p>提交时间：{{ app.createTime }}</p>
                <p v-if="app.duration">时长：{{ app.duration }}天</p>
              </div>
              <div class="application-actions" v-if="app.status === 'pending'">
                <button class="btn btn-warning" @click="handleCancel(app.id)">取消申请</button>
              </div>
            </div>
          </div>
        </div>
        <div class="no-applications" v-else>
          <p>暂无申请记录</p>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import dayjs from 'dayjs'

const router = useRouter()
const currentUser = ref(JSON.parse(localStorage.getItem('currentUser')))
const today = ref(dayjs().format('YYYY-MM-DD'))
const form = ref({
  type: '',
  date: '',
  duration: '',
  reason: '',
  attachment: null
})
const selectedFile = ref(null)
const applications = ref([])

// 获取申请历史
const getApplications = () => {
  // 检查currentUser是否存在
  if (!currentUser.value) {
    alert('用户信息异常，请重新登录')
    handleLogout()
    return
  }
  
  applications.value = JSON.parse(localStorage.getItem('exceptionApplications') || '[]')
    .filter(app => app.employeeId === currentUser.value.employeeId)
    .sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
}

const handleFileUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    selectedFile.value = file
    // 这里可以添加文件上传逻辑，由于是前端模拟，我们只保存文件名
    form.value.attachment = file.name
  }
}

const handleSubmit = () => {
  // 检查currentUser是否存在
  if (!currentUser.value) {
    alert('用户信息异常，请重新登录')
    handleLogout()
    return
  }
  
  // 创建新申请
  const newApplication = {
    id: Date.now(),
    employeeId: currentUser.value.employeeId,
    employeeName: currentUser.value.name,
    type: form.value.type,
    date: form.value.date,
    duration: form.value.duration,
    reason: form.value.reason,
    attachment: form.value.attachment,
    status: 'pending', // pending: 待审批, approved: 已通过, rejected: 已拒绝
    createTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
  }
  
  // 保存到localStorage
  const allApplications = JSON.parse(localStorage.getItem('exceptionApplications') || '[]')
  allApplications.push(newApplication)
  localStorage.setItem('exceptionApplications', JSON.stringify(allApplications))
  
  // 更新申请列表
  getApplications()
  
  // 重置表单
  form.value = {
    type: '',
    date: '',
    duration: '',
    reason: '',
    attachment: null
  }
  selectedFile.value = null
  
  alert('申请提交成功，等待审批')
}

const handleCancel = (id) => {
  if (confirm('确定要取消这个申请吗？')) {
    const allApplications = JSON.parse(localStorage.getItem('exceptionApplications') || '[]')
    const updatedApplications = allApplications.map(app => 
      app.id === id ? { ...app, status: 'cancelled' } : app
    )
    localStorage.setItem('exceptionApplications', JSON.stringify(updatedApplications))
    getApplications()
    alert('申请已取消')
  }
}

const getTypeText = (type) => {
  switch (type) {
    case 'late': return '迟到申请'
    case 'early': return '早退申请'
    case 'leave': return '请假申请'
    default: return '未知类型'
  }
}

const getStatusText = (status) => {
  switch (status) {
    case 'pending': return '待审批'
    case 'approved': return '已通过'
    case 'rejected': return '已拒绝'
    case 'cancelled': return '已取消'
    default: return '未知状态'
  }
}

const handleLogout = () => {
  localStorage.removeItem('isLoggedIn')
  localStorage.removeItem('currentUser')
  router.push('/login')
}

onMounted(() => {
  // 检查currentUser是否存在
  if (!currentUser.value) {
    alert('用户信息异常，请重新登录')
    handleLogout()
    return
  }
  
  getApplications()
})
</script>

<style scoped>
.exception-container {
  min-height: 100vh;
}

.dashboard-header {
  background-color: #409eff;
  color: white;
  padding: 15px 0;
  margin-bottom: 30px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.application-form-card {
  margin-bottom: 30px;
  max-width: 800px;
  margin-left: auto;
  margin-right: auto;
}

.application-form {
  margin-top: 20px;
}

.file-upload {
  position: relative;
}

.file-upload input[type="file"] {
  position: absolute;
  opacity: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
}

.file-upload-label {
  display: block;
  padding: 10px;
  border: 1px dashed #dcdfe6;
  border-radius: 4px;
  text-align: center;
  color: #909399;
  cursor: pointer;
  transition: border-color 0.3s;
}

.file-upload-label:hover {
  border-color: #409eff;
}

.application-list-card {
  max-width: 1200px;
  margin: 0 auto;
}

.application-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.application-item {
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.application-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.application-type {
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  color: white;
}

.application-type.late {
  background-color: #e6a23c;
}

.application-type.early {
  background-color: #f56c6c;
}

.application-type.leave {
  background-color: #67c23a;
}

.application-status {
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
}

.application-status.pending {
  background-color: #fdf6ec;
  color: #e6a23c;
}

.application-status.approved {
  background-color: #f0f9eb;
  color: #67c23a;
}

.application-status.rejected {
  background-color: #fef0f0;
  color: #f56c6c;
}

.application-status.cancelled {
  background-color: #f5f7fa;
  color: #909399;
}

.application-details p {
  margin-bottom: 8px;
  font-size: 14px;
}

.application-actions {
  margin-top: 15px;
}

.no-applications {
  text-align: center;
  padding: 60px 0;
  color: #909399;
}

@media (max-width: 768px) {
  .application-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
}
</style>