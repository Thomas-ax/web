<template>
  <div class="sidebar-container" style="width: 200px; background: #2d3a4b; height: 100vh; color: white;">
    <el-menu
      default-active="/dashboard"
      background-color="#2d3a4b"
      text-color="#fff"
      active-text-color="#409eff"
      router
      mode="vertical"
    >
      <!-- 只显示首页 -->
      <el-menu-item index="/dashboard">
        <i class="el-icon-home"></i>
        <span>首页</span>
      </el-menu-item>
    </el-menu>
  </div>
</template>

<script>
export default { data() { return {} } }
</script>
