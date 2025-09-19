/**
 * 镜像模型
 */

const mongoose = require('mongoose');

const imageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, '镜像名称是必填项'],
    trim: true,
    maxlength: [100, '镜像名称不能超过100个字符']
  },
  
  displayName: {
    type: String,
    required: [true, '显示名称是必填项'],
    trim: true,
    maxlength: [200, '显示名称不能超过200个字符']
  },
  
  version: {
    type: String,
    required: [true, '版本号是必填项'],
    trim: true
  },
  
  osType: {
    type: String,
    required: [true, '操作系统类型是必填项'],
    enum: ['linux', 'windows', 'other'],
    lowercase: true
  },
  
  osDistro: {
    type: String,
    required: [true, '操作系统发行版是必填项'],
    lowercase: true
    // 示例: centos, ubuntu, debian, rhel, windows-server 等
  },
  
  osVersion: {
    type: String,
    required: [true, '操作系统版本是必填项']
    // 示例: 7.9, 20.04, 2019 等
  },
  
  architecture: {
    type: String,
    required: [true, '架构是必填项'],
    enum: ['x86_64', 'aarch64', 'armhf'],
    lowercase: true
  },
  
  bootMode: {
    type: [String],
    required: [true, '启动模式是必填项'],
    validate: {
      validator: function(v) {
        return v.length > 0;
      },
      message: '至少需要指定一种启动模式'
    },
    enum: ['legacy', 'uefi']
  },
  
  fileInfo: {
    fileName: {
      type: String,
      required: true
    },
    filePath: {
      type: String,
      required: true
    },
    fileSize: {
      type: Number,
      required: true
    },
    md5: {
      type: String,
      lowercase: true
    },
    sha256: {
      type: String,
      lowercase: true
    }
  },
  
  kernelInfo: {
    vmlinuz: String,
    initrd: String,
    kernelParams: {
      type: String,
      default: ''
    }
  },
  
  metadata: {
    description: {
      type: String,
      maxlength: [500, '描述不能超过500个字符']
    },
    tags: [{
      type: String,
      trim: true
    }],
    minDisk: {
      type: Number,
      default: 20, // GB
      min: 1
    },
    minMemory: {
      type: Number,
      default: 2, // GB
      min: 0.5
    },
    supportedDrivers: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Driver'
    }]
  },
  
  status: {
    type: String,
    enum: ['uploading', 'processing', 'available', 'error', 'deprecated'],
    default: 'uploading'
  },
  
  uploadProgress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  
  errorMessage: String,
  
  usageCount: {
    type: Number,
    default: 0,
    min: 0
  },
  
  lastUsedAt: Date,
  
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  isPublic: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// 索引
imageSchema.index({ name: 1, version: 1 }, { unique: true });
imageSchema.index({ osType: 1, osDistro: 1 });
imageSchema.index({ architecture: 1 });
imageSchema.index({ status: 1 });
imageSchema.index({ 'metadata.tags': 1 });
imageSchema.index({ uploadedBy: 1 });
imageSchema.index({ createdAt: -1 });

// 虚拟字段：完整名称
imageSchema.virtual('fullName').get(function() {
  return `${this.name}-${this.version}`;
});

// 虚拟字段：格式化的文件大小
imageSchema.virtual('fileSizeFormatted').get(function() {
  const size = this.fileInfo?.fileSize;
  if (!size) return '0 B';
  
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let i = 0;
  let fileSize = size;
  
  while (fileSize >= 1024 && i < units.length - 1) {
    fileSize /= 1024;
    i++;
  }
  
  return `${fileSize.toFixed(2)} ${units[i]}`;
});

// 方法：增加使用次数
imageSchema.methods.incrementUsage = async function() {
  this.usageCount++;
  this.lastUsedAt = new Date();
  return this.save();
};

// 静态方法：查找可用镜像
imageSchema.statics.findAvailable = function(filter = {}) {
  return this.find({
    ...filter,
    status: 'available'
  });
};

// 静态方法：根据操作系统查找
imageSchema.statics.findByOS = function(osType, osDistro, osVersion) {
  const query = { status: 'available' };
  
  if (osType) query.osType = osType;
  if (osDistro) query.osDistro = osDistro;
  if (osVersion) query.osVersion = osVersion;
  
  return this.find(query);
};

// 删除前中间件：清理文件
imageSchema.pre('remove', async function(next) {
  // TODO: 添加文件删除逻辑
  // 需要删除实际的ISO文件和提取的kernel/initrd文件
  console.log(`正在删除镜像文件: ${this.fullName}`);
  next();
});

const Image = mongoose.model('Image', imageSchema);

module.exports = Image;