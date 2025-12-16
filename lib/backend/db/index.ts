import { Pool } from 'pg';

// 构建数据库连接配置
const getDbConfig = () => {
  // 优先使用 DATABASE_URL
  if (process.env.DATABASE_URL) {
    return {
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined,
    };
  }

  // 如果没有 DATABASE_URL，使用单独的环境变量
  const config: any = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'ieltea_db',
    user: process.env.DB_USER || 'ieltea',
    password: process.env.DB_PASSWORD || 'ieltea_password',
  };

  if (process.env.NODE_ENV === 'production') {
    config.ssl = { rejectUnauthorized: false };
  }

  return config;
};

let pool: any = null;

export const getPool = (): any => {
  if (!pool) {
    pool = new Pool(getDbConfig());

    pool.on('connect', () => {
      console.log('✅ Connected to PostgreSQL database');
    });

    pool.on('error', (err: Error) => {
      console.error('❌ Unexpected error on idle client', err);
      process.exit(-1);
    });

    // 测试连接
    pool.query('SELECT NOW()', (err: Error | null) => {
      if (err) {
        console.error('❌ Database connection test failed:', err.message);
        console.error('💡 Please check your DATABASE_URL or DB_* environment variables');
      }
    });
  }

  return pool;
};

export default getPool();
