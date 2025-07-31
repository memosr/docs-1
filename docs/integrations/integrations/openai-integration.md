# OpenAI Integration Example

This example demonstrates how to integrate the Execution Escrow library with OpenAI's API to process transaction requests through natural language.

## Prerequisites

- OpenAI API key
- Execution Escrow OpenAI adapter installed (`npm install @navalabs/execution-escrow-openai`)
- Environment variables configured

## Environment Setup

Ensure the following environment variables are set:

```env
# OpenAI Configuration
OPENAI_API_KEY=sk-...

# Execution Escrow Configuration
RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
PRIVATE_KEY=0x...
SAFE_ADDRESS=0x...
SIGNER_ADDRESS=0x...
PINATA_JWT=your-pinata-jwt-token
PINATA_GATEWAY=your-pinata-gateway-url
NAVA_INBOX=0x...
ARBITER_ADDRESS=0x...
```

## Complete Example

```typescript
import 'dotenv/config';
import OpenAI from 'openai';
import { OpenAIAdapter, OpenAIRequest } from '@navalabs/execution-escrow-openai';
import { ConfigFactory } from '@navalabs/execution-escrow-shared';

console.log("🔧 OpenAI Example Script Loaded");

// Add global error handlers to catch unhandled rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
    console.error('Stack trace:', reason instanceof Error ? reason.stack : 'No stack trace');
    process.exit(1);
});

process.on('uncaughtException', (error) => {
    console.error('❌ Uncaught Exception:', error);
    console.error('Stack trace:', error.stack);
    process.exit(1);
});

// Additional validation for OpenAI-specific requirements
if (!process.env.OPENAI_API_KEY) {
    console.error('❌ OPENAI_API_KEY is required for this example');
    process.exit(1);
}

console.log("📋 Available environment variables:");
console.log(`   - RPC_URL: ${process.env.RPC_URL ? '✅ Set' : '❌ Not set (will use default)'}`);
console.log(`   - PRIVATE_KEY: ${process.env.PRIVATE_KEY ? '✅ Set' : '❌ Not set'}`);
console.log(`   - SAFE_ADDRESS: ${process.env.SAFE_ADDRESS ? '✅ Set' : '❌ Not set'}`);
console.log(`   - SIGNER_ADDRESS: ${process.env.SIGNER_ADDRESS ? '✅ Set' : '❌ Not set'}`);
console.log(`   - OPENAI_API_KEY: ${process.env.OPENAI_API_KEY ? '✅ Set' : '❌ Not set'}`);

// Configuration from environment variables with validation
const config = ConfigFactory.forOpenAI();

// Initialize OpenAI client
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY!
});

// Create the execution escrow adapter
const escrowAdapter = new OpenAIAdapter(config, openai);

// Example usage
async function main() {
    console.log("🚀 Starting OpenAI example...");
    try {
        // Initialize the adapter
        console.log("📝 Initializing the adapter...");
        await escrowAdapter.init();
        console.log("✅ Adapter initialized successfully!");
        
        // Example transaction request
        const request: OpenAIRequest = {
            messages: [
                {
                    role: "user",
                    content: "I want to send 0.1 ETH to 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045"
                }
            ],
            model: "gpt-4o-mini",
            temperature: 0.2
        };
        
        // Process the transaction
        console.log("💸 Processing transaction request...");
        const response = await escrowAdapter.proposeTransaction(request);
        console.log("📤 Transaction proposal completed");
        
        if (response.success) {
            console.log("✅ Transaction processed successfully!");
            console.log("Response:", response.content);
            console.log("Tracking info:", response.data?.trackingInfo);
        } else {
            console.error("❌ Transaction failed:", response.error);
        }
        
    } catch (error) {
        console.error("❌ Error in main function:", error);
        console.error("Stack trace:", error instanceof Error ? error.stack : 'No stack trace available');
    } finally {
        console.log("🧹 Cleaning up...");
        try {
            await escrowAdapter.shutdown();
            console.log("✅ Cleanup completed");
        } catch (cleanupError) {
            console.error("⚠️ Error during cleanup:", cleanupError);
        }
    }
}

// Run examples
console.log("🎬 Starting OpenAI Execution Escrow Example");
main().then(() => {
    console.log("🎉 Example completed successfully!");
    process.exit(0);
}).catch((error) => {
    console.error("💥 Example failed:", error);
    console.error("Stack trace:", error.stack);
    process.exit(1);
});
```

## Key Features

### Environment Validation
The example includes comprehensive environment variable validation to ensure all required configuration is present before execution.

### Error Handling
Robust error handling with global process event listeners for unhandled rejections and uncaught exceptions.

### Transaction Processing
- Initializes the OpenAI adapter with proper configuration
- Processes natural language transaction requests
- Returns structured responses with tracking information

### Cleanup
Proper resource cleanup in the finally block to ensure graceful shutdown.

## Usage

1. Set up your environment variables
2. Install dependencies: `pnpm install`
3. Run the example: `pnpm example:openai`

The example will:
1. Validate environment configuration
2. Initialize the OpenAI adapter
3. Process a sample transaction request
4. Display the results
5. Clean up resources 