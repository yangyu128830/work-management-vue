<template>
  <div class="record-container">
    <header class="dashboard-header">
      <div class="container flex-between">
        <h1>打卡记录</h1>
        <div class="user-info">
          <span>{{ currentUser.name }} - {{ currentUser.department }}</span>
          <button class="btn btn-primary" @click="handleLogout">退出登录</button>
        </div>
      </div>
    </header>
    
    <main class="container">
      <div class="card">
        <div class="month-selector">
          <button class="btn btn-primary" @click="previousMonth">‹</button>
          <span>{{ currentMonthText }}</span>
          <button class="btn btn-primary" @click="nextMonth">›</button>
        </div>
        
        <div class="record-list">
          <div class="record-item" v-for="record in filteredRecords" :key="record.id">
            <div class="record-date">
              <div class="date-day">{{ dayjs(record.date).format('DD') }}</div>
              <div class="date-week">{{ getWeekDay(record.date) }}</div>
            </div>
            <div class="record-info">
              <div class="record-times">
                <span class="clock-in">上班：{{ record.clockInTime || '未打卡' }}</span>
                <span class="clock-out">下班：{{ record.clockOutTime || '未打卡' }}</span>
              </div>
              <div class="record-status" :class="record.status">
                {{ getStatusText(record.status) }}
              </div>
            </div>
          </div>
        </div>
        
        <div class="no-records" v-if="filteredRecords.length === 0">
          <p>本月暂无打卡记录</p>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import dayjs from 'dayjs'

const router = useRouter()
const currentUser = ref(JSON.parse(localStorage.getItem('currentUser')))
const currentMonth = ref(dayjs())
const attendanceRecords = ref([])

// 获取打卡记录
const getAttendanceRecords = () => {
  // 检查currentUser是否存在
  if (!currentUser.value) {
    alert('用户信息异常，请重新登录')
    handleLogout()
    return
  }
  
  attendanceRecords.value = JSON.parse(localStorage.getItem('attendanceRecords') || '[]')
}

// 过滤当前月份的记录
const filteredRecords = computed(() => {
  return attendanceRecords.value
    .filter(record => 
      record.employeeId === currentUser.value.employeeId &&
      dayjs(record.date).isSame(currentMonth.value, 'month')
    )
    .sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf())
})

// 当前月份文本
const currentMonthText = computed(() => {
  return currentMonth.value.format('YYYY年MM月')
})

// 上一个月
const previousMonth = () => {
  currentMonth.value = currentMonth.value.subtract(1, 'month')
}

// 下一个月
const nextMonth = () => {
  currentMonth.value = currentMonth.value.add(1, 'month')
}

// 获取星期几
const getWeekDay = (date) => {
  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return weekDays[dayjs(date).day()]
}

// 获取状态文本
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
  
  getAttendanceRecords()
})
</script>

<style scoped>
.record-container {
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

.month-selector {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin-bottom: 30px;
  font-size: 20px;
  font-weight: 500;
}

.record-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.record-item {
  display: flex;
  gap: 20px;
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 8px;
  align-items: center;
}

.record-date {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 80px;
  height: 80px;
  background-color: #409eff;
  color: white;
  border-radius: 8px;
  justify-content: center;
}

.date-day {
  font-size: 24px;
  font-weight: bold;
}

.date-week {
  font-size: 14px;
}

.record-info {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.record-times {
  display: flex;
  gap: 30px;
  font-size: 16px;
}

.clock-in {
  color: #67c23a;
}

.clock-out {
  color: #409eff;
}

.record-status {
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
}

.record-status.normal {
  background-color: #f0f9eb;
  color: #67c23a;
}

.record-status.late {
  background-color: #fdf6ec;
  color: #e6a23c;
}

.record-status.early {
  background-color: #fef0f0;
  color: #f56c6c;
}

.record-status.absent {
  background-color: #f5f7fa;
  color: #909399;
}

.no-records {
  text-align: center;
  padding: 60px 0;
  color: #909399;
}

@media (max-width: 768px) {
  .record-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .record-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    margin-top: 10px;
  }
  
  .record-times {
    flex-direction: column;
    gap: 5px;
  }
}
</style>