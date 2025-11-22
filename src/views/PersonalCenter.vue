<template>
  <div class="personal-container">
    <header class="dashboard-header">
      <div class="container flex-between">
        <h1>个人中心</h1>
        <div class="user-info">
          <span>{{ currentUser.name }}</span>
          <button class="btn btn-primary" @click="handleLogout">退出登录</button>
        </div>
      </div>
    </header>
    
    <main class="container">
      <div class="card personal-info-card">
        <h2 class="card-title">个人信息</h2>
        <div class="info-item">
          <label class="info-label">姓名：</label>
          <span class="info-value">{{ currentUser.name }}</span>
        </div>
        <div class="info-item">
          <label class="info-label">工号：</label>
          <span class="info-value">{{ currentUser.employeeId }}</span>
        </div>
        <div class="info-item">
          <label class="info-label">部门：</label>
          <span class="info-value">{{ currentUser.department }}</span>
        </div>
      </div>
      
      <div class="card attendance-stats-card">
        <h2 class="card-title">考勤统计</h2>
        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-number">{{ currentMonthStats.totalDays }}</div>
            <div class="stat-label">本月应出勤</div>
          </div>
          <div class="stat-item">
            <div class="stat-number">{{ currentMonthStats.attendanceDays }}</div>
            <div class="stat-label">实际出勤</div>
          </div>
          <div class="stat-item">
            <div class="stat-number">{{ currentMonthStats.lateCount }}</div>
            <div class="stat-label">迟到次数</div>
          </div>
          <div class="stat-item">
            <div class="stat-number">{{ currentMonthStats.earlyCount }}</div>
            <div class="stat-label">早退次数</div>
          </div>
        </div>
      </div>
      
      <div class="card change-password-card">
        <h2 class="card-title">修改密码</h2>
        <form class="password-form" @submit.prevent="handleChangePassword">
          <div class="form-group">
            <label class="form-label">原密码</label>
            <input
              type="password"
              class="form-input"
              v-model="passwordForm.oldPassword"
              placeholder="请输入原密码"
              required
            />
          </div>
          <div class="form-group">
            <label class="form-label">新密码</label>
            <input
              type="password"
              class="form-input"
              v-model="passwordForm.newPassword"
              placeholder="请输入新密码"
              required
              minlength="6"
            />
          </div>
          <div class="form-group">
            <label class="form-label">确认新密码</label>
            <input
              type="password"
              class="form-input"
              v-model="passwordForm.confirmPassword"
              placeholder="请确认新密码"
              required
              minlength="6"
            />
          </div>
          <button type="submit" class="btn btn-primary">修改密码</button>
        </form>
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
const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})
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

// 计算本月考勤统计
const currentMonthStats = computed(() => {
  const currentMonth = dayjs()
  const userRecords = attendanceRecords.value.filter(record => 
    record.employeeId === currentUser.value.employeeId &&
    dayjs(record.date).isSame(currentMonth, 'month')
  )
  
  // 计算本月应出勤天数（假设周一到周五上班）
  const startOfMonth = currentMonth.startOf('month')
  const endOfMonth = currentMonth.endOf('month')
  let totalDays = 0
  for (let d = startOfMonth; d.isBefore(endOfMonth) || d.isSame(endOfMonth); d = d.add(1, 'day')) {
    const day = d.day()
    if (day >= 1 && day <= 5) { // 周一到周五
      totalDays++
    }
  }
  
  // 计算实际出勤天数
  const attendanceDays = userRecords.filter(record => 
    record.clockInTime && record.clockOutTime
  ).length
  
  // 计算迟到次数
  const lateCount = userRecords.filter(record => 
    record.status === 'late' || record.status === 'late_and_early'
  ).length
  
  // 计算早退次数
  const earlyCount = userRecords.filter(record => 
    record.status === 'early' || record.status === 'late_and_early'
  ).length
  
  return {
    totalDays,
    attendanceDays,
    lateCount,
    earlyCount
  }
})

const handleChangePassword = () => {
  // 验证原密码（模拟）
  if (passwordForm.value.oldPassword !== '123456') { // 假设初始密码都是123456
    alert('原密码错误')
    return
  }
  
  // 验证新密码和确认密码
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    alert('新密码和确认密码不一致')
    return
  }
  
  // 验证密码长度
  if (passwordForm.value.newPassword.length < 6) {
    alert('密码长度不能少于6位')
    return
  }
  
  alert('密码修改成功')
  passwordForm.value = {
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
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
.personal-container {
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

.personal-info-card {
  margin-bottom: 30px;
}

.info-item {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  font-size: 16px;
}

.info-label {
  width: 100px;
  font-weight: 500;
}

.info-value {
  flex: 1;
}

.attendance-stats-card {
  margin-bottom: 30px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-top: 20px;
}

.stat-item {
  text-align: center;
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.stat-number {
  font-size: 36px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 10px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.change-password-card {
  max-width: 600px;
  margin: 0 auto;
}

.password-form {
  margin-top: 20px;
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>