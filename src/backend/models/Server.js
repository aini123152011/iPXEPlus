/**
 * 服务器模型
 */

const mongoose = require('mongoose');

const serverSchema = new mongoose.Schema({
  hostname: {
    type: String,
    trim: true,
    maxlength: [255, '主机名不能超过255个字符']
  },
  
  macAddress: {
    type: String,
    required: [true, 'MAC地址是必填项'],
    unique: true,
    uppercase: true,
    match: [/^([0-9A-F]{2}[:-]){5}([0-9A-F]{2})$/, '请提供有效的MAC地址']
  },
  
  ipAddress: {
    type: String,
    match: [/^(\d{1,3}\.){3}\d{1,3}$/, '请提供有效的IP地址']
  },
  
  ipmiAddress: {
    type: String,
    match: [/^(\d{1,3}\.){3}\d{1,3}$/, '请提供有效的IPMI地址']
  },
  
  hardware: {
    manufacturer: String,     // 制造商
    model: String,            // 型号
    serialNumber: String,     // 序列号
    biosVersion: String,      // BIOS版本
    
    cpu: {
      model: String,          // CPU型号
      cores: Number,          // 核心数
      threads: Number,        // 线程数
      frequency: String       // 频率
    },
    
    memory: {
      total: Number,          // 总容量(GB)
      slots: Number,          // 内存槽位数
      modules: [{             // 内存模块
        size: Number,         // 容量(GB)
        type: String,         // 类型: DDR4/DDR5
        speed: String         // 频率
      }]
    },
    
    disks: [{                 // 硬盘列表
      model: String,          // 型号
      size: Number,           // 容量(GB)
      type: {                 // 类型
        type: String,
        enum: ['HDD', 'SSD', 'NVMe']
      },
      interface: {            // 接口
        type: String,
        enum: ['SATA', 'SAS', 'NVMe', 'IDE']
      }
    }],
    
    networkCards: [{          // 网卡列表
      model: String,          // 型号
      macAddress: String,     // MAC地址
      speed: String,          // 速率: 1G/10G/25G/100G
      portCount: Number       // 端口数
    }],
    
    raidController: {         // RAID控制器
      model: String,
      firmware: String
    }
  },
  
  architecture: {
    type: String,
    enum: ['x86_64', 'aarch64'],
    lowercase: true
  },
  
  bootMode: {
    type: String,
    enum: ['legacy', 'uefi'],
    lowercase: true
  },
  
  status: {
    type: String,
    enum: ['discovered', 'provisioning', 'deploying', 'deployed', 'failed', 'maintenance'],
    default: 'discovered'
  },
  
  groupIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ServerGroup'
  }],
  
  tags: [{
    type: String,
    trim: true
  }],
  
  location: {
    datacenter: String,       // 数据中心
    rack: String,            // 机柜
    unit: String             // U位
  },
  
  lastDeployment: {
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DeploymentTask'
    },
    imageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Image'
    },
    deployedAt: Date,
    deployedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  
  discoveredAt: Date,         // 发现时间
  
  notes: {
    type: String,
    maxlength: [1000, '备注不能超过1000个字符']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// 索引
serverSchema.index({ macAddress: 1 }, { unique: true });
serverSchema.index({ ipAddress: 1 });
serverSchema.index({ status: 1 });
serverSchema.index({ groupIds: 1 });
serverSchema.index({ tags: 1 });
serverSchema.index({ 'hardware.serialNumber': 1 });
serverSchema.index({ discoveredAt: -1 });

// 虚拟字段：显示名称
serverSchema.virtual('displayName').get(function() {
  return this.hostname || this.ipAddress || this.macAddress;
});

// 虚拟字段：内存大小格式化
serverSchema.virtual('memoryFormatted').get(function() {
  const memory = this.hardware?.memory?.total;
  if (!memory) return 'Unknown';
  return `${memory} GB`;
});

// 虚拟字段：总磁盘容量
serverSchema.virtual('totalDiskSize').get(function() {
  if (!this.hardware?.disks || this.hardware.disks.length === 0) return 0;
  return this.hardware.disks.reduce((total, disk) => total + (disk.size || 0), 0);
});

// 虚拟字段：总磁盘容量格式化
serverSchema.virtual('totalDiskSizeFormatted').get(function() {
  const size = this.totalDiskSize;
  if (!size) return 'Unknown';
  
  if (size >= 1024) {
    return `${(size / 1024).toFixed(2)} TB`;
  }
  return `${size} GB`;
});

// 方法：更新硬件信息
serverSchema.methods.updateHardware = async function(hardwareInfo) {
  this.hardware = { ...this.hardware, ...hardwareInfo };
  this.status = 'discovered';
  this.discoveredAt = new Date();
  return this.save();
};

// 方法：设置部署状态
serverSchema.methods.setDeploymentStatus = async function(status, taskId, imageId, userId) {
  this.status = status;
  
  if (status === 'deployed') {
    this.lastDeployment = {
      taskId,
      imageId,
      deployedAt: new Date(),
      deployedBy: userId
    };
  }
  
  return this.save();
};

// 静态方法：查找待部署服务器
serverSchema.statics.findAvailable = function() {
  return this.find({
    status: { $in: ['discovered', 'failed'] }
  });
};

// 静态方法：根据MAC地址查找或创建
serverSchema.statics.findOrCreateByMac = async function(macAddress, serverData = {}) {
  let server = await this.findOne({ macAddress: macAddress.toUpperCase() });
  
  if (!server) {
    server = await this.create({
      macAddress: macAddress.toUpperCase(),
      ...serverData,
      status: 'discovered',
      discoveredAt: new Date()
    });
  }
  
  return server;
};

// 静态方法：批量更新状态
serverSchema.statics.updateStatus = async function(serverIds, status) {
  return this.updateMany(
    { _id: { $in: serverIds } },
    { $set: { status, updatedAt: new Date() } }
  );
};

const Server = mongoose.model('Server', serverSchema);

module.exports = Server;