# MaiarAI Integration Example

This example demonstrates how to integrate the Execution Escrow library with MaiarAI as a plugin for secure transaction processing.

## Prerequisites

- MaiarAI runtime environment
- Execution Escrow MaiarAI adapter installed (`npm install @navalabs/execution-escrow-maiarai`)
- Environment variables configured

## Plugin Implementation

```typescript
import 'dotenv/config';
import { MaiarAIAdapter } from '@navalabs/execution-escrow-maiarai';
import { ConfigFactory, ExecutionEscrowConfig } from '@navalabs/execution-escrow-shared';

// Configuration from environment variables with validation
const config = ConfigFactory.forMaiarAI();

// Create and configure the adapter
class ExecutionEscrowPlugin extends MaiarAIAdapter {
    constructor(config: ExecutionEscrowConfig) {
        super(config);
    }
    
    // Override to set runtime when plugin is loaded
    public async setMaiarRuntime(runtime: any): Promise<void> {
        this.setRuntime(runtime);
        await this.init();
    }
    
    // Get executors for MaiarAI registration
    public getPluginExecutors() {
        return this.getExecutors();
    }
}

// Usage in MaiarAI runtime
export async function createExecutionEscrowPlugin(runtime: any): Promise<ExecutionEscrowPlugin> {
    const plugin = new ExecutionEscrowPlugin(config);
    await plugin.setMaiarRuntime(runtime);
    return plugin;
}

// Example task handler
export async function handleTransactionTask(plugin: ExecutionEscrowPlugin, task: any) {
    try {
        const result = await plugin.proposeTransaction(task);
        
        if (result.success) {
            console.log("✅ Transaction proposed successfully!");
            console.log("Next steps:", result.data.nextSteps);
            console.log("Tracking info:", result.data.trackingInfo);
        } else {
            console.error("❌ Transaction failed:", result.data.error);
        }
        
        return result;
    } catch (error) {
        console.error("Error handling transaction:", error);
        throw error;
    }
}
```

## Key Features

### Plugin Architecture
- Extends `MaiarAIAdapter` for seamless integration
- Provides runtime registration interface
- Exposes executors for MaiarAI task handling

### Runtime Integration
- Automatic initialization when plugin is loaded
- Runtime-aware configuration
- Task-based transaction processing

### Error Handling
- Comprehensive error handling for transaction failures
- Structured response format for MaiarAI compatibility

## Usage

### 1. Plugin Registration

```typescript
// In your MaiarAI application
import { createExecutionEscrowPlugin } from './execution-escrow-plugin';

// Register the plugin with MaiarAI runtime
const escrowPlugin = await createExecutionEscrowPlugin(runtime);
```

### 2. Task Processing

```typescript
// Handle transaction tasks
const result = await handleTransactionTask(escrowPlugin, {
    userMessage: "Send 0.1 ETH to my friend",
    metadata: {
        recipientAddress: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
        amount: "0.1"
    }
});
```

### 3. Plugin Configuration

Ensure your environment variables are properly configured for MaiarAI integration:

```env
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

## Benefits

- **Seamless Integration**: Plugin-based architecture works natively with MaiarAI
- **Secure Processing**: All transactions go through the execution escrow workflow
- **Runtime Aware**: Adapts to MaiarAI's execution environment
- **Type Safe**: Full TypeScript support for development 