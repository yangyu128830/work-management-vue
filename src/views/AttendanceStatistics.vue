<template>
  <div class="statistics-container">
    <header class="dashboard-header">
      <div class="container flex-between">
        <h1>考勤统计</h1>
        <div class="user-info">
          <span>{{ currentUser.name }}</span>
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
        
        <div class="charts-container">
          <div class="chart-item">
            <h3 class="chart-title">考勤状态统计</h3>
            <div id="statusChart" ref="statusChartRef" class="chart"></div>
          </div>
          
          <div class="chart-item">
            <h3 class="chart-title">每日打卡情况</h3>
            <div id="dailyChart" ref="dailyChartRef" class="chart"></div>
          </div>
        </div>
        
        <div class="stats-table">
          <h3 class="table-title">详细统计数据</h3>
          <table class="data-table">
            <thead>
              <tr>
                <th>状态</th>
                <th>次数</th>
                <th>占比</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>正常</td>
                <td>{{ stats.normal }}</td>
                <td>{{ stats.normalPercent }}%</td>
              </tr>
              <tr>
                <td>迟到</td>
                <td>{{ stats.late }}</td>
                <td>{{ stats.latePercent }}%</td>
              </tr>
              <tr>
                <td>早退</td>
                <td>{{ stats.early }}</td>
                <td>{{ stats.earlyPercent }}%</td>
              </tr>
              <tr>
                <td>旷工</td>
                <td>{{ stats.absent }}</td>
                <td>{{ stats.absentPercent }}%</td>
              </tr>
              <tr>
                <td>总计</td>
                <td>{{ stats.total }}</td>
                <td>100%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import dayjs from 'dayjs'
import * as echarts from 'echarts'

const router = useRouter()
const currentUser = ref(JSON.parse(localStorage.getItem('currentUser')))
const currentMonth = ref(dayjs())
const attendanceRecords = ref([])
const statusChartRef = ref(null)
const dailyChartRef = ref(null)
let statusChart = null
let dailyChart = null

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

// 计算统计数据
const stats = computed(() => {
  const currentMonthRecords = attendanceRecords.value.filter(record => 
    record.employeeId === currentUser.value.employeeId &&
    dayjs(record.date).isSame(currentMonth.value, 'month')
  )
  
  // 计算本月应出勤天数（周一到周五）
  const startOfMonth = currentMonth.value.startOf('month')
  const endOfMonth = currentMonth.value.endOf('month')
  let totalWorkDays = 0
  const allDates = []
  for (let d = startOfMonth; d.isBefore(endOfMonth) || d.isSame(endOfMonth); d = d.add(1, 'day')) {
    const day = d.day()
    if (day >= 1 && day <= 5) { // 周一到周五
      totalWorkDays++
      allDates.push(d.format('YYYY-MM-DD'))
    }
  }
  
  // 统计各状态天数
  const normal = currentMonthRecords.filter(record => 
    record.status === 'normal' && record.clockInTime && record.clockOutTime
  ).length
  
  const late = currentMonthRecords.filter(record => 
    record.status === 'late' || record.status === 'late_and_early'
  ).length
  
  const early = currentMonthRecords.filter(record => 
    record.status === 'early' || record.status === 'late_and_early'
  ).length
  
  // 旷工天数 = 应出勤天数 - 实际出勤天数
  const attendanceDays = currentMonthRecords.filter(record => 
    record.clockInTime && record.clockOutTime
  ).length
  const absent = totalWorkDays - attendanceDays
  
  const total = totalWorkDays
  
  return {
    normal,
    late,
    early,
    absent,
    total,
    normalPercent: total > 0 ? Math.round((normal / total) * 100) : 0,
    latePercent: total > 0 ? Math.round((late / total) * 100) : 0,
    earlyPercent: total > 0 ? Math.round((early / total) * 100) : 0,
    absentPercent: total > 0 ? Math.round((absent / total) * 100) : 0
  }
})

// 准备图表数据
const prepareChartsData = () => {
  // 状态统计图表数据
  const statusChartData = {
    legend: ['正常', '迟到', '早退', '旷工'],
    series: [
      {
        name: '考勤状态',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 18,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: stats.value.normal, name: '正常', itemStyle: { color: '#67c23a' } },
          { value: stats.value.late, name: '迟到', itemStyle: { color: '#e6a23c' } },
          { value: stats.value.early, name: '早退', itemStyle: { color: '#f56c6c' } },
          { value: stats.value.absent, name: '旷工', itemStyle: { color: '#909399' } }
        ]
      }
    ]
  }
  
  // 每日打卡情况图表数据
  const startOfMonth = currentMonth.value.startOf('month')
  const endOfMonth = currentMonth.value.endOf('month')
  const dates = []
  const dailyData = []
  
  for (let d = startOfMonth; d.isBefore(endOfMonth) || d.isSame(endOfMonth); d = d.add(1, 'day')) {
    const day = d.day()
    if (day >= 1 && day <= 5) { // 只显示工作日
      const dateStr = d.format('MM/DD')
      dates.push(dateStr)
      
      const record = attendanceRecords.value.find(r => 
        r.employeeId === currentUser.value.employeeId && r.date === d.format('YYYY-MM-DD')
      )
      
      if (record && record.clockInTime && record.clockOutTime) {
        if (record.status === 'normal') {
          dailyData.push(3)
        } else if (record.status === 'late') {
          dailyData.push(2)
        } else if (record.status === 'early') {
          dailyData.push(1)
        } else {
          dailyData.push(0)
        }
      } else {
        dailyData.push(0)
      }
    }
  }
  
  const dailyChartData = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      formatter: function(params) {
        const value = params[0].value
        let status = ''
        if (value === 3) status = '正常'
        else if (value === 2) status = '迟到'
        else if (value === 1) status = '早退'
        else status = '旷工'
        return `${params[0].name}<br/>${status}`
      }
    },
    xAxis: {
      type: 'category',
      data: dates
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 3,
      interval: 1,
      axisLabel: {
        formatter: function(value) {
          if (value === 3) return '正常'
          else if (value === 2) return '迟到'
          else if (value === 1) return '早退'
          else return '旷工'
        }
      }
    },
    series: [
      {
        name: '考勤状态',
        type: 'bar',
        data: dailyData,
        itemStyle: {
          color: function(params) {
            const value = params.value
            if (value === 3) return '#67c23a'
            else if (value === 2) return '#e6a23c'
            else if (value === 1) return '#f56c6c'
            else return '#909399'
          }
        }
      }
    ]
  }
  
  return { statusChartData, dailyChartData }
}

// 初始化图表
const initCharts = () => {
  if (statusChartRef.value) {
    statusChart = echarts.init(statusChartRef.value)
    updateCharts()
  }
  
  if (dailyChartRef.value) {
    dailyChart = echarts.init(dailyChartRef.value)
    updateCharts()
  }
}

// 更新图表
const updateCharts = () => {
  const { statusChartData, dailyChartData } = prepareChartsData()
  
  if (statusChart) {
    statusChart.setOption(statusChartData)
  }
  
  if (dailyChart) {
    dailyChart.setOption(dailyChartData)
  }
}

// 窗口大小变化时重绘图表
const handleResize = () => {
  if (statusChart) {
    statusChart.resize()
  }
  
  if (dailyChart) {
    dailyChart.resize()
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
  initCharts()
  window.addEventListener('resize', handleResize)
})

watch(currentMonth, () => {
  updateCharts()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  if (statusChart) {
    statusChart.dispose()
  }
  if (dailyChart) {
    dailyChart.dispose()
  }
})
</script>

<style scoped>
.statistics-container {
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

.charts-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
  margin-bottom: 30px;
}

.chart-item {
  background-color: #f9f9f9;
  padding: 20px;
  border-radius: 8px;
}

.chart-title {
  text-align: center;
  margin-bottom: 20px;
  font-size: 18px;
  font-weight: 500;
}

.chart {
  width: 100%;
  height: 300px;
}

.stats-table {
  margin-top: 30px;
}

.table-title {
  margin-bottom: 20px;
  font-size: 18px;
  font-weight: 500;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table th,
.data-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.data-table th {
  background-color: #f5f7fa;
  font-weight: 600;
}

@media (max-width: 768px) {
  .charts-container {
    grid-template-columns: 1fr;
  }
  
  .chart {
    height: 250px;
  }
}
</style>