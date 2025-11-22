<template>
  <div class="dashboard-container">
    <header class="dashboard-header">
      <div class="container flex-between">
        <h1>上班打卡管理系统</h1>
        <div class="user-info">
          <span>欢迎，{{ currentUser.name }}</span>
          <button class="btn btn-primary" @click="handleLogout">退出登录</button>
        </div>
      </div>
    </header>
    
    <main class="container">
      <div class="dashboard-content">
        <!-- 打卡区域 -->
        <div class="card attendance-card">
          <h2 class="card-title">今日打卡</h2>
          <div class="current-time">
            {{ currentDateTime }}
          </div>
          <div class="attendance-buttons">
            <button 
              class="btn btn-success btn-large"
              :disabled="hasClockedIn"
              @click="handleClockIn"
            >
              上班打卡
            </button>
            <button 
              class="btn btn-primary btn-large"
              :disabled="!hasClockedIn || hasClockedOut"
              @click="handleClockOut"
            >
              下班打卡
            </button>
          </div>
          <div class="attendance-status" v-if="todayRecord">
            <p>上班打卡：{{ todayRecord.clockInTime || '未打卡' }}</p>
            <p>下班打卡：{{ todayRecord.clockOutTime || '未打卡' }}</p>
            <p>状态：{{ getStatusText(todayRecord.status) }}</p>
          </div>
        </div>
        
        <!-- 消息提醒 -->
        <div class="card notification-card">
          <h2 class="card-title">消息提醒</h2>
          <div class="notification-list" v-if="notifications.length > 0">
            <div class="notification-item" v-for="notification in notifications" :key="notification.id">
              <div class="notification-content">
                <div class="notification-title">{{ notification.title }}</div>
                <div class="notification-time">{{ notification.time }}</div>
              </div>
              <div class="notification-status" :class="notification.status">
                {{ notification.status === 'pending' ? '待处理' : '已处理' }}
              </div>
            </div>
          </div>
          <div class="no-notifications" v-else>
            <p>暂无消息</p>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import dayjs from 'dayjs'

const router = useRouter()
const currentUser = ref(JSON.parse(localStorage.getItem('currentUser')))
const currentDateTime = ref('')
const hasClockedIn = ref(false)
const hasClockedOut = ref(false)
const todayRecord = ref(null)
const notifications = ref([])

// 更新当前时间
const updateCurrentTime = () => {
  currentDateTime.value = dayjs().format('YYYY年MM月DD日 HH:mm:ss')
}

// 获取今日打卡记录
const getTodayRecord = () => {
  // 检查currentUser是否存在
  if (!currentUser.value) {
    alert('用户信息异常，请重新登录')
    handleLogout()
    return
  }
  
  const records = JSON.parse(localStorage.getItem('attendanceRecords') || '[]')
  const today = dayjs().format('YYYY-MM-DD')
  todayRecord.value = records.find(record => record.date === today && record.employeeId === currentUser.value.employeeId)
  
  if (todayRecord.value) {
    hasClockedIn.value = !!todayRecord.value.clockInTime
    hasClockedOut.value = !!todayRecord.value.clockOutTime
  }
}

// 获取消息提醒
const getNotifications = () => {
  // 检查currentUser是否存在
  if (!currentUser.value) {
    alert('用户信息异常，请重新登录')
    handleLogout()
    return
  }
  
  const apps = JSON.parse(localStorage.getItem('exceptionApplications') || '[]')
  const userApps = apps.filter(app => app.employeeId === currentUser.value.employeeId)
  notifications.value = userApps.map(app => ({
    id: app.id,
    title: `${app.type === 'leave' ? '请假' : app.type === 'late' ? '迟到' : '早退'}申请${app.status === 'pending' ? '待审批' : app.status === 'approved' ? '已通过' : '已拒绝'}`,
    time: app.createTime,
    status: app.status
  }))
}

const handleClockIn = () => {
  // 检查currentUser是否存在
  if (!currentUser.value) {
    alert('用户信息异常，请重新登录')
    handleLogout()
    return
  }
  
  const now = dayjs().format('HH:mm:ss')
  const today = dayjs().format('YYYY-MM-DD')
  
  // 检查是否已打卡
  if (hasClockedIn.value) {
    alert('您已打卡上班')
    return
  }
  
  // 创建打卡记录
  const newRecord = {
    id: Date.now(),
    employeeId: currentUser.value.employeeId,
    employeeName: currentUser.value.name,
    date: today,
    clockInTime: now,
    clockOutTime: null,
    status: now > '09:00' ? 'late' : 'normal'
  }
  
  // 保存到localStorage
  const records = JSON.parse(localStorage.getItem('attendanceRecords') || '[]')
  records.push(newRecord)
  localStorage.setItem('attendanceRecords', JSON.stringify(records))
  
  hasClockedIn.value = true
  todayRecord.value = newRecord
  
  alert(`上班打卡成功！时间：${now}`)
}

const handleClockOut = () => {
  // 检查currentUser是否存在
  if (!currentUser.value) {
    alert('用户信息异常，请重新登录')
    handleLogout()
    return
  }
  
  const now = dayjs().format('HH:mm:ss')
  
  // 检查是否已打卡下班
  if (hasClockedOut.value) {
    alert('您已打卡下班')
    return
  }
  
  // 更新打卡记录
  todayRecord.value.clockOutTime = now
  todayRecord.value.status = now < '18:00' ? 'early' : todayRecord.value.status
  
  // 保存到localStorage
  const records = JSON.parse(localStorage.getItem('attendanceRecords') || '[]')
  const index = records.findIndex(record => record.id === todayRecord.value.id)
  if (index !== -1) {
    records[index] = todayRecord.value
    localStorage.setItem('attendanceRecords', JSON.stringify(records))
  }
  
  hasClockedOut.value = true
  
  alert(`下班打卡成功！时间：${now}`)
}

const getStatusText = (status) => {
  switch (status) {
    case 'normal': return '正常'
    case 'late': return '迟到'
    case 'early': return '早退'
    case 'absent': return '旷工'
    default: return '未知'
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
  
  // 每秒更新时间
  updateCurrentTime()
  setInterval(updateCurrentTime, 1000)
  
  // 获取今日打卡记录
  getTodayRecord()
  
  // 获取消息提醒
  getNotifications()
})
</script>

<style scoped>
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

.dashboard-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.attendance-card {
  text-align: center;
}

.current-time {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 20px 0;
}

.attendance-buttons {
  display: flex;
  gap: 15px;
  margin: 30px 0;
}

.btn-large {
  flex: 1;
  height: 50px;
  font-size: 18px;
}

.attendance-status {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
  text-align: left;
}

.attendance-status p {
  margin-bottom: 10px;
  font-size: 16px;
}

.notification-card {
  max-height: 500px;
  overflow-y: auto;
}

.notification-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 0;
  border-bottom: 1px solid #eee;
}

.notification-item:last-child {
  border-bottom: none;
}

.notification-content {
  flex: 1;
}

.notification-title {
  font-weight: 500;
  margin-bottom: 5px;
}

.notification-time {
  font-size: 12px;
  color: #909399;
}

.notification-status {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.notification-status.pending {
  background-color: #fdf6ec;
  color: #e6a23c;
}

.notification-status.approved {
  background-color: #f0f9eb;
  color: #67c23a;
}

.notification-status.rejected {
  background-color: #fef0f0;
  color: #f56c6c;
}

.no-notifications {
  text-align: center;
  padding: 40px 0;
  color: #909399;
}

@media (max-width: 768px) {
  .dashboard-content {
    grid-template-columns: 1fr;
  }
  
  .attendance-buttons {
    flex-direction: column;
  }
}
</style>