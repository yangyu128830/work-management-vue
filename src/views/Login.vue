<template>
  <div class="login-container">
    <div class="login-card">
      <h2 class="login-title">上班打卡管理系统</h2>
      
      <!-- 登录表单 -->
      <form class="login-form" @submit.prevent="handleLogin" v-if="!isRegisterMode">
        <div class="form-group">
          <label class="form-label">员工账号</label>
          <input
            type="text"
            class="form-input"
            v-model="form.username"
            placeholder="请输入员工账号"
            required
          />
        </div>
        <div class="form-group">
          <label class="form-label">密码</label>
          <input
            type="password"
            class="form-input"
            v-model="form.password"
            placeholder="请输入密码"
            required
          />
        </div>
        <div class="form-group flex-between">
          <label class="checkbox-label">
            <input type="checkbox" v-model="form.remember" />
            <span>记住密码</span>
          </label>
          <a href="#" class="forgot-password" @click.prevent="handleForgot">忘记密码</a>
        </div>
        <button type="submit" class="btn btn-primary btn-block">登录</button>
        <div class="register-link">
          <span>没有账号？</span>
          <a href="#" @click.prevent="toggleRegisterMode">立即注册</a>
        </div>
      </form>
      
      <!-- 注册表单 -->
      <form class="login-form" @submit.prevent="handleRegister" v-else>
        <div class="form-group">
          <label class="form-label">员工账号</label>
          <input
            type="text"
            class="form-input"
            v-model="registerForm.username"
            placeholder="请输入员工账号"
            required
          />
        </div>
        <div class="form-group">
          <label class="form-label">姓名</label>
          <input
            type="text"
            class="form-input"
            v-model="registerForm.name"
            placeholder="请输入姓名"
            required
          />
        </div>
        <div class="form-group">
          <label class="form-label">部门</label>
          <input
            type="text"
            class="form-input"
            v-model="registerForm.department"
            placeholder="请输入部门"
            required
          />
        </div>
        <div class="form-group">
          <label class="form-label">密码</label>
          <input
            type="password"
            class="form-input"
            v-model="registerForm.password"
            placeholder="请输入密码（至少6位）"
            required
            minlength="6"
          />
        </div>
        <div class="form-group">
          <label class="form-label">确认密码</label>
          <input
            type="password"
            class="form-input"
            v-model="registerForm.confirmPassword"
            placeholder="请确认密码"
            required
            minlength="6"
          />
        </div>
        <button type="submit" class="btn btn-success btn-block">注册</button>
        <div class="register-link">
          <span>已有账号？</span>
          <a href="#" @click.prevent="toggleRegisterMode">立即登录</a>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const isRegisterMode = ref(false)
const form = ref({
  username: '',
  password: '',
  remember: false
})
const registerForm = ref({
  username: '',
  name: '',
  department: '',
  password: '',
  confirmPassword: ''
})

// 获取用户数据（从localStorage读取或初始化默认数据）
const getUsers = () => {
  const users = JSON.parse(localStorage.getItem('users') || '[]')
  // 如果没有用户数据，初始化默认管理员账号
  if (users.length === 0) {
    const defaultUsers = [
      { username: 'admin', password: '123456', name: '管理员', department: '管理部', employeeId: '000' }
    ]
    localStorage.setItem('users', JSON.stringify(defaultUsers))
    return defaultUsers
  }
  return users
}

const users = getUsers()

onMounted(() => {
  // 从localStorage读取记住的密码
  const rememberedUser = localStorage.getItem('rememberedUser')
  if (rememberedUser) {
    const user = JSON.parse(rememberedUser)
    form.value.username = user.username
    form.value.password = user.password
    form.value.remember = true
  }
})

const handleLogin = () => {
  const user = users.find(u => u.username === form.value.username && u.password === form.value.password)
  if (user) {
    // 保存登录状态
    localStorage.setItem('isLoggedIn', 'true')
    localStorage.setItem('currentUser', JSON.stringify(user))
    
    // 记住密码
    if (form.value.remember) {
      localStorage.setItem('rememberedUser', JSON.stringify({
        username: form.value.username,
        password: form.value.password
      }))
    } else {
      localStorage.removeItem('rememberedUser')
    }
    
    alert('登录成功')
    router.push('/dashboard')
  } else {
    alert('账号或密码错误')
  }
}

const handleRegister = () => {
  // 验证密码一致性
  if (registerForm.value.password !== registerForm.value.confirmPassword) {
    alert('密码和确认密码不一致')
    return
  }
  
  // 验证密码长度
  if (registerForm.value.password.length < 6) {
    alert('密码长度不能少于6位')
    return
  }
  
  // 验证账号是否已存在
  const existingUser = users.find(u => u.username === registerForm.value.username)
  if (existingUser) {
    alert('该账号已存在')
    return
  }
  
  // 生成员工ID
  const maxEmployeeId = Math.max(...users.map(u => parseInt(u.employeeId)), 0)
  const newEmployeeId = String(maxEmployeeId + 1).padStart(3, '0')
  
  // 创建新用户
  const newUser = {
    username: registerForm.value.username,
    password: registerForm.value.password,
    name: registerForm.value.name,
    department: registerForm.value.department,
    employeeId: newEmployeeId
  }
  
  // 保存到localStorage
  users.push(newUser)
  localStorage.setItem('users', JSON.stringify(users))
  
  alert('注册成功，请登录')
  toggleRegisterMode()
  
  // 重置注册表单
  registerForm.value = {
    username: '',
    name: '',
    department: '',
    password: '',
    confirmPassword: ''
  }
}

const toggleRegisterMode = () => {
  isRegisterMode.value = !isRegisterMode.value
}

const handleForgot = () => {
  alert('请联系管理员重置密码')
}
</script>

<style scoped>
.login-container {
  width: 100%;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: center;
  align-items: center;
}

.login-card {
  width: 100%;
  max-width: 400px;
  background-color: white;
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.login-title {
  text-align: center;
  margin-bottom: 30px;
  color: #303133;
  font-size: 24px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  cursor: pointer;
  font-size: 14px;
}

.checkbox-label input {
  margin-right: 6px;
}

.forgot-password {
  font-size: 14px;
  color: #409eff;
  text-decoration: none;
}

.btn-block {
  width: 100%;
  height: 40px;
  font-size: 16px;
}

.register-link {
  text-align: center;
  margin-top: 15px;
  font-size: 14px;
}

.register-link a {
  color: #409eff;
  text-decoration: none;
  margin-left: 5px;
}

@media (max-width: 768px) {
  .login-card {
    margin: 0 20px;
    padding: 20px;
  }
}
</style>