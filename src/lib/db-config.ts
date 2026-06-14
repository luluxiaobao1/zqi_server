// 数据库配置
// 使用环境变量，开发时使用 .env.local 配置
export const dbConfig = {
  host: process.env.DB_HOST || '10.237.4.230',
  port: parseInt(process.env.DB_PORT || '21621', 10),
  database: process.env.DB_DATABASE || 'zhiqi',
  user: process.env.DB_USER || 'super18092_rw',
  password: process.env.DB_PASSWORD || '081ee4d125082213',
};
