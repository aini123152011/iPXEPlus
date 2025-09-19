# iPXE Plus - 服务器部署管理平台

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-%3E%3D5.0-green)](https://www.mongodb.com/)

## 📖 项目简介

iPXE Plus 是一个基于 iPXE 的企业级服务器自动化部署管理平台，支持多种硬件架构和启动模式，实现零接触自动化部署。

### ✨ 核心特性

- 🖥️ **多架构支持** - 支持 ARM、X86 等多种服务器架构
- 🚀 **多启动模式** - 兼容 Legacy BIOS 和 UEFI 启动模式
- 🎯 **智能驱动管理** - 自动检测硬件并注入所需驱动
- 📦 **镜像管理** - 集中管理操作系统安装镜像
- 🔧 **灵活配置** - 支持自定义安装参数和脚本
- 📊 **实时监控** - 部署进度实时监控和日志记录
- 🌐 **Web管理界面** - 现代化的响应式Web管理界面
- 🔒 **安全可靠** - 完善的权限控制和审计日志

### 🎯 支持的操作系统

#### Linux 发行版
- CentOS 7.x, 8.x, Stream 8/9
- RHEL 7.x, 8.x, 9.x
- Ubuntu 18.04, 20.04, 22.04 LTS
- Debian 10, 11, 12
- Rocky Linux 8.x, 9.x
- AlmaLinux 8.x, 9.x
- 国产 Linux（统信UOS、银河麒麟等）

#### Windows 系统
- Windows Server 2016/2019/2022
- Windows 10/11 Enterprise

#### 虚拟化平台
- VMware ESXi 6.x, 7.x, 8.x
- Citrix XenServer/Hypervisor

## 🏗️ 系统架构

```
┌─────────────────────────────────────────┐
│         Web管理界面 (React)              │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│      RESTful API (Node.js + Express)    │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│   业务服务层（镜像/配置/脚本/驱动）      │
└─────────────────────────────────────────┘
                    ↓
┌──────────────┬─────────────┬────────────┐
│   MongoDB    │    Redis    │    NFS     │
└──────────────┴─────────────┴────────────┘
                    ↓
┌─────────────────────────────────────────┐
│    PXE服务层 (DHCP/TFTP/HTTP/iPXE)      │
└─────────────────────────────────────────┘
```

## 🚀 快速开始

### 环境要求

- Node.js >= 18.0.0
- MongoDB >= 5.0
- Redis >= 6.0
- 操作系统: CentOS 7+, Ubuntu 18.04+, Debian 10+

### 安装步骤

```bash
# 克隆项目
git clone https://github.com/yourusername/iPXEPlus.git
cd iPXEPlus

# 安装后端依赖
cd src/backend
npm install

# 安装前端依赖
cd ../frontend
npm install

# 配置环境变量
cp .env.example .env
# 编辑 .env 文件，配置数据库连接等参数

# 启动 MongoDB 和 Redis
systemctl start mongod
systemctl start redis

# 启动后端服务
cd src/backend
npm run start

# 启动前端开发服务器
cd src/frontend
npm run dev
```

访问 http://localhost:3000 即可打开管理界面。

## 📚 文档

- [系统架构设计文档](docs/design/系统架构设计文档.md)
- [功能需求文档](docs/design/功能需求文档.md)
- [数据库设计文档](docs/design/数据库设计文档.md)
- [API 文档](docs/api/README.md)
- [部署指南](docs/manual/deployment.md)
- [用户手册](docs/manual/user-guide.md)

## 🛠️ 开发

### 项目结构

```
iPXEPlus/
├── docs/               # 项目文档
├── src/                # 源代码
│   ├── backend/        # 后端服务
│   ├── frontend/       # 前端应用
│   └── ipxe/          # iPXE 相关
├── database/          # 数据库脚本
├── config/            # 配置文件
├── scripts/           # 部署脚本
├── images/            # 镜像存储
├── tests/             # 测试代码
└── deployment/        # 部署相关
```

### 技术栈

- **后端**: Node.js, Express.js, MongoDB, Redis
- **前端**: React, Ant Design Pro, Redux Toolkit
- **PXE**: iPXE, DHCP, TFTP, HTTP
- **容器化**: Docker, Docker Compose
- **CI/CD**: GitHub Actions

## 🤝 贡献

欢迎贡献代码、报告问题或提出新功能建议！

1. Fork 本仓库
2. 创建您的功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交您的更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启一个 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 📞 联系方式

- 项目主页: [https://github.com/yourusername/iPXEPlus](https://github.com/yourusername/iPXEPlus)
- 问题反馈: [https://github.com/yourusername/iPXEPlus/issues](https://github.com/yourusername/iPXEPlus/issues)

## 🙏 致谢

感谢以下开源项目：

- [iPXE](https://ipxe.org/) - 网络引导固件
- [Node.js](https://nodejs.org/) - JavaScript 运行时
- [React](https://reactjs.org/) - 用户界面框架
- [MongoDB](https://www.mongodb.com/) - 文档数据库
- [Redis](https://redis.io/) - 内存数据库

---

⭐ 如果这个项目对您有帮助，请给我们一个星标！