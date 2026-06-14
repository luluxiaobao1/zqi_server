import mysql from 'mysql2/promise';
import { dbConfig } from '../src/lib/db-config';

async function initDatabase() {
  let connection: mysql.Connection | null = null;

  try {
    // 先连接数据库
    connection = await mysql.createConnection({
      host: dbConfig.host,
      port: dbConfig.port,
      database: dbConfig.database,
      user: dbConfig.user,
      password: dbConfig.password,
    });

    console.log('✅ 数据库连接成功');

    // 创建套餐表
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS packages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL COMMENT '套餐名称',
        identifier VARCHAR(100) NOT NULL COMMENT '资源包标识',
        product ENUM('ai-plan', 'lobster') NOT NULL COMMENT '选择产品：AI计划 or 龙虾',
        description TEXT COMMENT '套餐描述',
        type ENUM('monthly', 'addon') NOT NULL COMMENT 'monthly: 月包, addon: 加油包',
        price DECIMAL(10, 2) NOT NULL DEFAULT 0 COMMENT '售价',
        cost_price DECIMAL(10, 2) NOT NULL DEFAULT 0 COMMENT '成本价',
        price_hint VARCHAR(100) COMMENT '金额提示语',
        hour_limit5 INT DEFAULT NULL COMMENT '5小时限额',
        week_limit INT DEFAULT NULL COMMENT '周限额',
        month_limit INT DEFAULT NULL COMMENT '月限额',
        capability_desc TEXT COMMENT '套餐能力说明',
        lobster_count INT NOT NULL DEFAULT 0 COMMENT '龙虾数量',
        member_count INT NOT NULL DEFAULT 0 COMMENT '成员数，0表示不限制',
        available_models JSON COMMENT '可用模型列表',
        purchase_limit INT DEFAULT NULL COMMENT '购买限制',
        stock INT DEFAULT NULL COMMENT '库存',
        official_discount DECIMAL(5, 2) NOT NULL DEFAULT 10 COMMENT '官方折扣',
        internal_discount DECIMAL(5, 2) NOT NULL DEFAULT 10 COMMENT '内部折扣',
        svip_discount DECIMAL(5, 2) NOT NULL DEFAULT 10 COMMENT 'SVIP折扣',
        vip_discount DECIMAL(5, 2) NOT NULL DEFAULT 10 COMMENT 'VIP折扣',
        sold_count INT NOT NULL DEFAULT 0 COMMENT '已售数量',
        total_income DECIMAL(12, 2) NOT NULL DEFAULT 0 COMMENT '总收入',
        status ENUM('active', 'inactive') NOT NULL DEFAULT 'inactive' COMMENT '状态：active上架, inactive下架',
        create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        on_sale_time DATETIME DEFAULT NULL COMMENT '上架时间',
        features JSON COMMENT '特性列表',
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uk_identifier (identifier)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='套餐表';
    `);
    console.log('✅ packages 表创建成功');

    console.log('\n🎉 数据库初始化完成！');
  } catch (error) {
    console.error('❌ 数据库初始化失败:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initDatabase();
