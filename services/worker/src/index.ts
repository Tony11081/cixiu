import { JobProcessor } from './processor';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function main() {
  try {
    console.log('🚀 Starting StitchFlow Worker Service');
    
    // Initialize and start the job processor
    const processor = new JobProcessor();
    await processor.start();

    // Handle graceful shutdown
    process.on('SIGTERM', () => {
      console.log('Received SIGTERM, shutting down gracefully');
      process.exit(0);
    });

    process.on('SIGINT', () => {
      console.log('Received SIGINT, shutting down gracefully');
      process.exit(0);
    });

  } catch (error) {
    console.error('Failed to start worker service:', error);
    process.exit(1);
  }
}

main();