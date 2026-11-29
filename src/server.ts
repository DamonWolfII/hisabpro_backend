import type { Server } from 'node:http';

import app from './app';
import { env } from './config/env';
import { prisma } from './config/database';

let server: Server | undefined;
let isShuttingDown = false;

async function startServer(): Promise<void> {
  try {
    // Connect to PostgreSQL
    await prisma.$connect();

    console.log('PostgreSQL connected successfully');

    // Start Express server
    server = app.listen(env.PORT, () => {
      console.log(`HisabPro API running on port ${env.PORT}`);
      console.log(`Environment: ${env.NODE_ENV}`);
      console.log(`Health: http://localhost:${env.PORT}/api/health`);
    });

    server.on('error', (error) => {
      console.error('HTTP server error:', error);
      process.exitCode = 1;
    });
  } catch (error) {
    console.error('Failed to start HisabPro API:', error);

    await prisma.$disconnect().catch((disconnectError) => {
      console.error('Database disconnect error:', disconnectError);
    });

    process.exitCode = 1;
  }
}

async function shutdown(signal: string): Promise<void> {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;
  console.log(`\n${signal} received. Shutting down HisabPro API...`);

  try {
    // Stop accepting new HTTP connections
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server!.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
      });
    }

    // Disconnect PostgreSQL
    await prisma.$disconnect();

    console.log('PostgreSQL disconnected successfully');
    console.log('HisabPro API shut down successfully');

    process.exitCode = 0;
  } catch (error) {
    console.error('Error during server shutdown:', error);
    process.exitCode = 1;
  }
}

// Graceful shutdown handlers
process.on('SIGINT', () => {
  void shutdown('SIGINT');
});

process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});

// Start application
void startServer();
