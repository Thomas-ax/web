## 开发

```bash
# 克隆项目
git clone git@coding.jd.com:JoyInside-sdk/JoyInsider-memo-web.git

# 进入项目目录
cd JoyInsider-memo-web

# 安装依赖
npm config set registry https://registry.npmmirror.com
npm install

# 启动服务
npm run dev
```

浏览器访问 http://localhost:80

## 发布

```bash
# 构建测试环境
npm run build:stage

# 构建生产环境
npm run build:prod
```