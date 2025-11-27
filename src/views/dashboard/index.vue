<template>
  <div class="app-rule-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">APP调度规则配置</h2>
      <p class="page-desc">配置不同环境下APP的触发规则及调度策略</p>
    </div>

    <!-- 操作查询区 -->
    <el-card shadow="hover" class="operation-card">
      <div class="operation-bar">
        <el-form inline :model="queryForm" class="query-form">
          <!-- 环境选择 -->
          <el-form-item label="环境">
            <el-select
              v-model="queryForm.env"
              placeholder="请选择环境"
              @change="handleEnvChange"
              clearable
              style="width: 160px"
            >
              <el-option label="预发" value="pre" />
              <el-option label="线上" value="prod" />
            </el-select>
          </el-form-item>

          <!-- 企业选择（联动） -->
          <el-form-item label="企业">
            <el-select
              v-model="queryForm.companyId"
              placeholder="请选择企业"
              @change="handleCompanyChange"
              clearable
              style="width: 180px"
              :disabled="!queryForm.env"
            >
              <el-option
                v-for="company in filteredCompanies"
                :key="company.id"
                :label="company.name"
                :value="company.id"
              />
            </el-select>
          </el-form-item>

          <!-- APP选择（联动） -->
          <el-form-item label="APP">
            <el-select
              v-model="queryForm.appId"
              placeholder="请选择APP"
              clearable
              style="width: 180px"
              :disabled="!queryForm.companyId"
            >
              <el-option
                v-for="app in filteredApps"
                :key="app.id"
                :label="app.name"
                :value="app.id"
              />
            </el-select>
          </el-form-item>

          <!-- 查询按钮 -->
          <el-form-item>
            <el-button type="primary" @click="handleQuery">
              <i class="el-icon-search mr-1"></i>查询
            </el-button>
          </el-form-item>
        </el-form>

        <!-- 新增按钮 -->
        <el-button
          type="success"
          @click="handleAdd"
          icon="el-icon-plus"
          class="add-btn"
          :disabled="!canAddRule"
        >
          新增规则
          <el-tooltip
            v-if="!canAddRule"
            effect="dark"
            content="请先选择环境、企业和APP"
            placement="left"
          >
            <i class="el-icon-info-circle" style="margin-left: 5px;"></i>
          </el-tooltip>
        </el-button>
      </div>
    </el-card>

    <!-- 规则列表区 -->
    <el-card shadow="hover" class="table-card">
      <el-table
        :data="filteredRules"
        border
        stripe
        highlight-current-row
        :cell-style="{ padding: '12px 0' }"
        :header-cell-style="{ background: '#f5f7fa', color: '#333' }"
      >
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="env" label="环境" align="center" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.env === 'pre' ? 'info' : 'success'">
              {{ scope.row.env === 'pre' ? '预发' : '线上' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="companyName" label="企业" align="center" min-width="120" />
        <el-table-column prop="appName" label="APP" align="center" min-width="120" />
        <el-table-column prop="triggerType" label="触发规则" align="center" min-width="140">
          <template #default="scope">
            {{ getTriggerTypeName(scope.row.triggerType) }}
          </template>
        </el-table-column>
        <el-table-column prop="extraConfig" label="附加配置" align="center" min-width="120" />
        <el-table-column label="操作" align="center" width="180">
          <template #default="scope">
            <el-button
              type="text"
              size="small"
              class="edit-btn"
              @click="handleEdit(scope.row)"
            >
              <i class="el-icon-edit mr-1"></i>编辑
            </el-button>
            <el-button
              type="text"
              size="small"
              class="delete-btn"
              @click="handleDelete(scope.row.id)"
            >
              <i class="el-icon-delete mr-1"></i>删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 空状态 -->
      <div v-if="filteredRules.length === 0" class="empty-state">
        <el-empty description="暂无规则数据，请新增配置" />
      </div>
    </el-card>

    <!-- 新增/编辑规则弹窗 -->
    <el-dialog
      :title="dialogTitle"
      :visible.sync="dialogVisible"
      width="600px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form
        ref="ruleForm"
        :model="ruleForm"
        :rules="formRules"
        label-width="120px"
        class="rule-form"
      >
        <el-form-item label="环境" prop="env">
          <el-select v-model="ruleForm.env" disabled>
            <el-option label="预发" value="pre" />
            <el-option label="线上" value="prod" />
          </el-select>
        </el-form-item>

        <el-form-item label="企业" prop="companyId">
          <el-select v-model="ruleForm.companyId" disabled>
            <el-option
              v-for="company in companies"
              :key="company.id"
              :label="company.name"
              :value="company.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="APP" prop="appId">
          <el-select v-model="ruleForm.appId" disabled>
            <el-option
              v-for="app in apps"
              :key="app.id"
              :label="app.name"
              :value="app.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="触发规则类型" prop="triggerType">
          <el-select
            v-model="ruleForm.triggerType"
            placeholder="请选择触发规则类型"
            @change="handleTriggerTypeChange"
          >
            <el-option
              v-for="type in triggerTypes"
              :key="type.value"
              :label="type.label"
              :value="type.value"
            />
          </el-select>
        </el-form-item>

        <!-- 动态附加配置项 -->
        <el-form-item
          v-if="ruleForm.triggerType === 'ROUND'"
          label="轮数"
          prop="rounds"
        >
          <el-input
            v-model.number="ruleForm.rounds"
            placeholder="请输入触发轮数"
            min="1"
            type="number"
            style="width: 200px"
          />
        </el-form-item>

        <el-form-item
          v-if="ruleForm.triggerType === 'SCHEDULE'"
          label="调度周期"
          prop="cycle"
        >
          <el-select v-model="ruleForm.cycle" placeholder="请选择调度周期" style="width: 200px">
            <el-option label="1天" value="1" />
            <el-option label="3天" value="3" />
            <el-option label="7天" value="7" />
          </el-select>
        </el-form-item>
      </el-form>

      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">确认保存</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'AppScheduleRule',
  data() {
    return {
      // 查询表单
      queryForm: {
        env: '',
        companyId: '',
        appId: ''
      },

      // 企业列表
      companies: [
        { id: '1', name: '京东科技', env: 'pre' },
        { id: '2', name: '京东零售', env: 'pre' },
        { id: '3', name: '京东科技', env: 'prod' },
        { id: '4', name: '京东零售', env: 'prod' }
      ],

      // APP列表
      apps: [
        { id: '1', name: 'memo-manage', companyId: '1' },
        { id: '2', name: 'demo-app', companyId: '1' },
        { id: '3', name: 'retail-app', companyId: '2' },
        { id: '4', name: 'memo-manage', companyId: '3' },
        { id: '5', name: 'cloud-app', companyId: '4' }
      ],

      // 触发规则类型
      triggerTypes: [
        { label: '建联触发', value: 'ESTABLISHED' },
        { label: '断连时触发', value: 'CLOSED' },
        { label: '固定轮数触发', value: 'ROUND' },
        { label: '话前触发', value: 'BEFORE_TALK' },
        { label: '话后触发', value: 'AFTER_TALK' },
        { label: '调度触发', value: 'SCHEDULE' }
      ],

      // 规则列表数据
      ruleList: [
        {
          id: '1',
          env: 'pre',
          companyId: '1',
          companyName: '京东科技',
          appId: '1',
          appName: 'memo-manage',
          triggerType: 'ROUND',
          rounds: 5,
          extraConfig: '5轮'
        },
        {
          id: '2',
          env: 'prod',
          companyId: '3',
          companyName: '京东科技',
          appId: '4',
          appName: 'memo-manage',
          triggerType: 'SCHEDULE',
          cycle: '3',
          extraConfig: '3天'
        }
      ],

      // 弹窗控制
      dialogVisible: false,
      dialogTitle: '新增规则',

      // 表单数据
      ruleForm: {
        id: '',
        env: '',
        companyId: '',
        companyName: '',
        appId: '',
        appName: '',
        triggerType: '',
        rounds: 1,
        cycle: '1',
        extraConfig: ''
      },

      // 表单验证规则
      formRules: {
        triggerType: [{ required: true, message: '请选择触发规则类型', trigger: 'change' }],
        rounds: [{ required: true, message: '请输入轮数', trigger: 'blur', type: 'number', min: 1 }],
        cycle: [{ required: true, message: '请选择调度周期', trigger: 'change' }]
      }
    }
  },

  computed: {
    // 过滤后的企业列表
    filteredCompanies() {
      return this.queryForm.env
        ? this.companies.filter(company => company.env === this.queryForm.env)
        : []
    },

    // 过滤后的APP列表
    filteredApps() {
      return this.queryForm.companyId
        ? this.apps.filter(app => app.companyId === this.queryForm.companyId)
        : []
    },

    // 过滤后的规则列表
    filteredRules() {
      return this.ruleList.filter(rule => {
        const matchEnv = !this.queryForm.env || rule.env === this.queryForm.env
        const matchCompany = !this.queryForm.companyId || rule.companyId === this.queryForm.companyId
        const matchApp = !this.queryForm.appId || rule.appId === this.queryForm.appId
        return matchEnv && matchCompany && matchApp
      })
    },

    // 新增按钮是否可用
    canAddRule() {
      return !!this.queryForm.env && !!this.queryForm.companyId && !!this.queryForm.appId
    }
  },

  methods: {
    // 获取触发规则显示名称
    getTriggerTypeName(type) {
      const item = this.triggerTypes.find(t => t.value === type)
      return item ? item.label : type
    },

    // 环境变化时重置下级选择
    handleEnvChange() {
      this.queryForm.companyId = ''
      this.queryForm.appId = ''
    },

    // 企业变化时重置APP选择
    handleCompanyChange() {
      this.queryForm.appId = ''
    },

    // 查询规则
    handleQuery() {
      this.$message.success('查询成功')
    },

    // 新增规则
    handleAdd() {
      if (!this.canAddRule) {
        this.$message.warning('请先选择环境、企业和APP')
        return
      }

      const company = this.companies.find(c => c.id === this.queryForm.companyId)
      const app = this.apps.find(a => a.id === this.queryForm.appId)

      this.ruleForm = {
        id: '',
        env: this.queryForm.env,
        companyId: this.queryForm.companyId,
        companyName: company?.name || '',
        appId: this.queryForm.appId,
        appName: app?.name || '',
        triggerType: '',
        rounds: 1,
        cycle: '1',
        extraConfig: ''
      }
      this.dialogTitle = '新增规则'
      this.dialogVisible = true
    },

    // 编辑规则
    handleEdit(row) {
      if (!row) return
      this.ruleForm = JSON.parse(JSON.stringify(row))
      this.dialogTitle = '编辑规则'
      this.dialogVisible = true
    },

    // 删除规则
    handleDelete(id) {
      this.$confirm('确定删除该规则吗？', '确认删除', {
        type: 'warning'
      }).then(() => {
        this.ruleList = this.ruleList.filter(item => item.id !== id)
        this.$message.success('删除成功')
      }).catch(() => {
        this.$message.info('已取消删除')
      })
    },

    // 触发类型变化处理
    handleTriggerTypeChange() {
      if (this.ruleForm.triggerType === 'ROUND') {
        this.ruleForm.extraConfig = `${this.ruleForm.rounds}轮`
      } else if (this.ruleForm.triggerType === 'SCHEDULE') {
        this.ruleForm.extraConfig = `${this.ruleForm.cycle}天`
      } else {
        this.ruleForm.extraConfig = '无'
      }
    },

    // 保存规则
    handleSave() {
      this.$refs.ruleForm.validate(valid => {
        if (valid) {
          // 处理附加配置文本
          if (this.ruleForm.triggerType === 'ROUND') {
            this.ruleForm.extraConfig = `${this.ruleForm.rounds}轮`
          } else if (this.ruleForm.triggerType === 'SCHEDULE') {
            this.ruleForm.extraConfig = `${this.ruleForm.cycle}天`
          } else {
            this.ruleForm.extraConfig = '无'
          }

          // 新增规则
          if (!this.ruleForm.id) {
            this.ruleForm.id = Date.now().toString()
            this.ruleList.push({ ...this.ruleForm })
            this.$message.success('新增规则成功')
          } else {
            // 编辑规则
            const index = this.ruleList.findIndex(item => item.id === this.ruleForm.id)
            if (index !== -1) {
              this.ruleList[index] = { ...this.ruleForm }
              this.$message.success('编辑规则成功')
            }
          }

          this.dialogVisible = false
        }
      })
    },

    // 弹窗关闭后重置表单
    resetForm() {
      this.$refs.ruleForm?.resetFields()
      this.ruleForm = {
        id: '',
        env: '',
        companyId: '',
        companyName: '',
        appId: '',
        appName: '',
        triggerType: '',
        rounds: 1,
        cycle: '1',
        extraConfig: ''
      }
    }
  }
}
</script>

<style scoped>
.app-rule-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  margin-bottom: 20px;
}

.page-title {
  font-size: 22px;
  color: #1f2329;
  font-weight: 600;
  margin-bottom: 8px;
}

.page-desc {
  font-size: 14px;
  color: #6b7280;
}

.operation-card {
  margin-bottom: 20px;
}

.operation-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.add-btn {
  padding: 8px 16px;
}

.table-card {
  overflow: hidden;
}

.empty-state {
  padding: 40px 0;
  text-align: center;
}

.rule-form {
  padding: 10px 0;
}

.dialog-footer {
  text-align: right;
}

.edit-btn {
  color: #409eff;
}

.delete-btn {
  color: #f56c6c;
}

.edit-btn:hover, .delete-btn:hover {
  opacity: 0.8;
}

/* 响应式适配 */
@media (max-width: 768px) {
  .operation-bar {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
