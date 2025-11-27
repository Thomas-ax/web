<template>
  <div class="app-wrapper">
    <!-- 左侧固定菜单（静态） -->
    <aside class="sidebar-container" style="width: 210px; background: #2e3b4e; color: white; min-height: 100vh;">
      <div class="sidebar-menu">
        <el-menu default-active="/dashboard" class="el-menu-vertical-demo" background-color="#2e3b4e" text-color="#fff" active-text-color="#ffd04b">
          <el-menu-item index="/dashboard">
            <i class="el-icon-menu"></i>
            <span slot="title">首页</span>
          </el-menu-item>
          <el-menu-item index="/example/table">
            <i class="el-icon-table"></i>
            <span slot="title">app调度规则</span>
          </el-menu-item>
        </el-menu>
      </div>
    </aside>
    <!-- 主内容区 -->
    <div class="main-container" style="margin-left: 210px; padding: 20px;">
      <router-view />
    </div>
  </div>
</template>

<script>
export default {
  name: 'Layout',
  data() {
    return {}
  }
}
</script>
