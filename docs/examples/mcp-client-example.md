# MCP Client Example

This example demonstrates how to interact with the Execution Escrow MCP tools programmatically. It shows how to:

1. Connect to the MCP server
2. List available tools
3. Call tools with different parameters
4. Handle responses and errors

## Prerequisites

- Node.js 18+
- Execution Escrow MCP adapter installed (`npm install @navalabs/execution-escrow-mcp`)
- Environment variables configured

## Complete Example

```typescript
#!/usr/bin/env node
import 'dotenv/config';

/**
 * MCP Client Example
 * 
 * This example demonstrates how to interact with the Execution Escrow MCP tools
 * programmatically. It shows how to:
 * 1. Connect to the MCP server
 * 2. List available tools
 * 3. Call tools with different parameters
 * 4. Handle responses and errors
 */

import { MCPServerAdapter } from '@navalabs/execution-escrow-mcp';
import { ConfigFactory } from '@navalabs/execution-escrow-shared';

// Configuration from environment variables with validation
const config = ConfigFactory.forMCP();

/**
 * MCP Client Example Class
 * 
 * This class demonstrates how to use the Execution Escrow MCP tools
 * in a client application. In a real MCP setup, this would be handled
 * by Claude Desktop or another MCP client.
 */
class MCPClientExample {
  private adapter: MCPServerAdapter;

  constructor() {
    this.adapter = new MCPServerAdapter(config);
  }

  async init() {
    console.log('🚀 Initializing MCP Client Example...');
    await this.adapter.init();
    console.log('✅ MCP Adapter initialized successfully');
  }

  async listTools() {
    console.log('\n📋 Available MCP Tools:');
      const tools = this.adapter.getMCPTools();
    
    tools.forEach((tool, index) => {
      console.log(`\n${index + 1}. ${tool.name}`);
      console.log(`   Description: ${tool.description}`);
      console.log(`   Required params: ${tool.inputSchema.required?.join(', ') || 'None'}`);
    });
  }

  async demonstrateDirectTransaction() {
    console.log('\n🔄 Testing proposeDirectTransaction...');
    
    try {
      const result = await this.adapter.proposeDirectTransaction({
        to: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
        value: "100000000000000000", // 0.1 ETH in wei
        userMessage: "Example: Send 0.1 ETH to test address",
        conversationHistory: [
          { role: "user", content: "I want to send some ETH to my friend" },
          { role: "assistant", content: "I'll help you send ETH. What's the recipient address?" }
        ],
        metadata: {
          source: "mcp-client-example",
          timestamp: Date.now()
        }
      });

      console.log(`✅ Direct Transaction Result:`);
      console.log(`   Success: ${result.success}`);
      console.log(`   Message: ${result.content}`);
      
      if (result.data) {
        console.log(`   Transaction ID: ${result.data.transactionId || 'N/A'}`);
        console.log(`   Safe Address: ${result.data.safeAddress || 'N/A'}`);
      }
      
      if (result.error) {
        console.log(`   Error: ${result.error}`);
      }
    } catch (error) {
      console.error(`❌ Direct Transaction Error:`, error);
    }
  }

  async demonstrateStructuredTransaction() {
    console.log('\n🔄 Testing proposeTransaction with structured data...');
    
    try {
            const result = await this.adapter.proposeTransaction({
        userMessage: "Example: Send 0.05 ETH using structured transaction",
        conversationHistory: [
          { role: "user", content: "Send 0.05 ETH to my wallet" }
        ],
        metadata: {
          transactionDetails: {
            to: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
            value: "50000000000000000", // 0.05 ETH in wei
            data: "0x",
            operation: 0
          },
          source: "mcp-client-example",
          timestamp: Date.now()
        }
      });

      console.log(`✅ Structured Transaction Result:`);
      console.log(`   Success: ${result.success}`);
      console.log(`   Message: ${result.content}`);
      
      if (result.data) {
        console.log(`   Transaction ID: ${result.data.transactionId || 'N/A'}`);
        console.log(`   Safe Address: ${result.data.safeAddress || 'N/A'}`);
          }
          
      if (result.error) {
        console.log(`   Error: ${result.error}`);
        }
      } catch (error) {
      console.error(`❌ Structured Transaction Error:`, error);
    }
  }

  async demonstrateErrorHandling() {
    console.log('\n🔄 Testing error handling...');
    
    try {
      // This should fail because transaction details are missing
      const result = await this.adapter.proposeTransaction({
        userMessage: "This will fail - no transaction details provided",
        metadata: {
          source: "mcp-client-example"
        }
      });

      console.log(`⚠️  Expected Error Result:`);
      console.log(`   Success: ${result.success}`);
      console.log(`   Message: ${result.content}`);
      console.log(`   Error: ${result.error}`);
    } catch (error) {
      console.error(`❌ Unexpected Error:`, error);
    }
  }

  async demonstrateContractInteraction() {
    console.log('\n🔄 Testing contract interaction...');
    
    try {
      // Example: ERC20 token transfer
      const erc20TransferData = "0xa9059cbb000000000000000000000000742d35cc6606fe66175c2ad26bb62f96ecd4531a0000000000000000000000000000000000000000000000000de0b6b3a7640000"; // transfer(address,uint256)
      
      const result = await this.adapter.proposeDirectTransaction({
        to: "0xA0b86a33E6441b8F87c8F2f8b9B0A4D7c2f5D8e7", // Example ERC20 token address
        value: "0", // No ETH value for token transfer
        data: erc20TransferData,
        userMessage: "Example: Transfer 1 token to address",
        conversationHistory: [
          { role: "user", content: "Transfer 1 token to my friend" }
        ],
        metadata: {
          tokenAddress: "0xA0b86a33E6441b8F87c8F2f8b9B0A4D7c2f5D8e7",
          tokenSymbol: "EXAMPLE",
          source: "mcp-client-example"
        }
      });
      
      console.log(`✅ Contract Interaction Result:`);
      console.log(`   Success: ${result.success}`);
      console.log(`   Message: ${result.content}`);
      
      if (result.data) {
        console.log(`   Transaction ID: ${result.data.transactionId || 'N/A'}`);
      }
      
      if (result.error) {
        console.log(`   Error: ${result.error}`);
      }
    } catch (error) {
      console.error(`❌ Contract Interaction Error:`, error);
    }
  }

  async shutdown() {
    console.log('\n🔄 Shutting down MCP Client Example...');
    await this.adapter.shutdown();
    console.log('✅ Shutdown complete');
  }
}

// Main execution
async function main() {
  const client = new MCPClientExample();
  
  try {
    await client.init();
    await client.listTools();
    await client.demonstrateDirectTransaction();
    await client.demonstrateStructuredTransaction();
    await client.demonstrateErrorHandling();
    await client.demonstrateContractInteraction();
  } catch (error) {
    console.error('❌ Example execution failed:', error);
  } finally {
    await client.shutdown();
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Received SIGINT, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Received SIGTERM, shutting down gracefully...');
  process.exit(0);
});

// Run the example
if (require.main === module) {
  main().catch((error) => {
    console.error('Fatal error:', error);
  process.exit(1);
});
}

export { MCPClientExample };
```

## Key Features

### Tool Discovery
The example demonstrates how to list and understand available MCP tools programmatically.

### Direct Transaction Processing
Shows how to use `proposeDirectTransaction` with explicit parameters for straightforward transaction requests.

### Structured Transaction Handling
Demonstrates `proposeTransaction` with pre-structured transaction data in metadata.

### Error Handling Examples
Includes intentional error scenarios to show proper error handling patterns.

### Contract Interaction
Examples of more complex interactions like ERC20 token transfers with custom contract data.

## Usage Scenarios

### 1. Tool Discovery
```typescript
const tools = adapter.getMCPTools();
console.log('Available tools:', tools.map(t => t.name));
```

### 2. Simple ETH Transfer
```typescript
const result = await adapter.proposeDirectTransaction({
  to: "0xRecipientAddress",
  value: "100000000000000000", // 0.1 ETH in wei
  userMessage: "Send 0.1 ETH to recipient"
});
```

### 3. Contract Interaction
```typescript
const result = await adapter.proposeDirectTransaction({
  to: "0xTokenContract",
  value: "0",
  data: "0xa9059cbb...", // ERC20 transfer data
  userMessage: "Transfer tokens"
});
```

### 4. Error Testing
```typescript
// This will fail gracefully
const result = await adapter.proposeTransaction({
  userMessage: "Invalid request",
  metadata: {} // Missing transaction details
});
```

## Running the Example

1. Set up environment variables
2. Install dependencies: `pnpm install`
3. Run: `pnpm example:mcp`

The example will execute all demonstration functions and show the complete MCP workflow. 