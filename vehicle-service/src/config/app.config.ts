export const appConfig = {
  port: parseInt(process.env.PORT ?? '3000', 10),
  database: {
    url: process.env.DATABASE_URL ?? '',
  },
  rabbitmq: {
    url: process.env.RABBITMQ_URL ?? 'amqp://rabbit:rabbit@localhost:5672',
  },
};
