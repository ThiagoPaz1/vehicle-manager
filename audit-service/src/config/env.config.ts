export const envConfig = {
  port: parseInt(process.env.PORT ?? '3001', 10),
  mongoUri:
    process.env.MONGODB_URI ??
    'mongodb://mongo:mongo@localhost:27017/audit_vehicle_db?authSource=admin',
  rabbitmqUrl:
    process.env.RABBITMQ_URL ?? 'amqp://rabbit:rabbit@localhost:5672',
  logLevel: process.env.LOG_LEVEL ?? 'info',
};
