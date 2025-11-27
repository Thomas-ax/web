<template>
  <div class="app-container">
    <el-table :data="tableData" border>
      <el-table-column prop="id" label="ID" />
      <el-table-column prop="username" label="用户名" />
      <el-table-column prop="nickname" label="昵称" />
      <el-table-column prop="status" label="状态" />
    </el-table>
  </div>
</template>

<script>
export default {
  data() {
    return {
      // 静态测试数据
      tableData: [
        { id: 1, username: 'admin', nickname: '管理员', status: '正常' },
        { id: 2, username: 'test', nickname: '测试用户', status: '正常' }
      ]
    }
  },
  created() {
    // 注释掉所有接口请求
    // this.getList()
  }
}
</script>
