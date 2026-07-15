import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { DatabaseFactory, IDatabase } from './db/DatabaseFactory';
import { createTodoRoutes } from './routes/todoRoutes';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler';
import { rateLimiter } from './middlewares/rateLimiter';
import { logger } from './utils/logger';
import { DatabaseConfig } from './types';

// Load environment variables
dotenv.config();

class App {
  private app: express.Express;
  private database: IDatabase;
  private port: number;

  constructor() {
    this.app = express();
    this.port = parseInt(process.env.PORT || '3001', 10);
    
    // Initialize database
    this.database = this.initializeDatabase();
    
    this.setupMiddleware();
    this.setupRoutes();
    this.setupErrorHandling();
  }

  private initializeDatabase(): IDatabase {
    const dbConfig: DatabaseConfig = {
      type: (process.env.DB_TYPE as DatabaseConfig['type']) || 'json',
      path: process.env.DB_PATH,
      host: process.env.DB_HOST,
      port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : undefined,
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    };

    return DatabaseFactory.create(dbConfig);
  }

  private setupMiddleware(): void {
    // Security middleware
    this.app.use(helmet());
    
    // CORS configuration
    this.app.use(cors({
      origin: process.env.CORS_ORIGIN || '*',
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }));

    // Request logging
    this.app.use(morgan('dev'));

    // Body parsing
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true }));

    // Rate limiting
    this.app.use(rateLimiter({ maxRequests: 100, windowMs: 60000 }));

    // Health check endpoint
    this.app.get('/health', (req, res) => {
      res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });

    // API info endpoint
    this.app.get('/api', (req, res) => {
      res.json({
        name: 'Todo App API',
        version: '1.0.0',
        endpoints: {
          todos: '/api/todos',
          health: '/health',
        },
      });
    });
  }

  private setupRoutes(): void {
    // API routes
    const todoRoutes = createTodoRoutes(this.database);
    this.app.use('/api/todos', todoRoutes);
  }

  private setupErrorHandling(): void {
    // 404 handler
    this.app.use(notFoundHandler);

    // Global error handler
    this.app.use(errorHandler);
  }

  public start(): void {
    this.app.listen(this.port, () => {
      logger.info(`Server running on port ${this.port}`);
      logger.info(`Database type: ${process.env.DB_TYPE || 'json'}`);
      logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`API available at http://localhost:${this.port}/api/todos`);
    });
  }

  public getApp(): express.Express {
    return this.app;
  }

  public getDatabase(): IDatabase {
    return this.database;
  }

  public close(): void {
    logger.info('Closing server...');
    // Close database connections if needed
    // For SQLite, we would need to cast and call close
    if (this.database && 'close' in this.database) {
      (this.database as unknown as { close: () => void }).close();
    }
  }
}

// Create and start the application
const app = new App();

// Handle graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  app.close();
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received. Shutting down gracefully...');
  app.close();
  process.exit(0);
});

// Start the server
app.start();

// Export for testing
export { app };
