# Quick Start

Get up and running with Navalabs Execution Escrow in 5 minutes using our OpenAI integration.

## Prerequisites

- OpenAI API key
- Execution Escrow library installed
- Environment variables configured

## Installation

```bash
# Install from GitHub (current)
npm install git+https://github.com/navalabs-dev/execution-escrow.git

# Install peer dependencies
npm install @safe-global/api-kit @safe-global/protocol-kit @safe-global/types-kit
npm install pinata openpgp viem zod openai
```

## Environment Setup

Create a `.env` file with the following variables:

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

## Basic Usage

```typescript
import OpenAI from 'openai';
import { OpenAIAdapter, ConfigFactory } from '@nava/execution-escrow';

// Configuration from environment variables
const config = ConfigFactory.forOpenAI();

// Initialize OpenAI client
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY!
});

// Create the execution escrow adapter
const escrowAdapter = new OpenAIAdapter(config, openai);

// Initialize and process a transaction
async function sendTransaction() {
    await escrowAdapter.init();
    
    const response = await escrowAdapter.proposeTransaction({
        messages: [
            {
                role: "user",
                content: "Send 0.1 ETH to 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045"
            }
        ],
        model: "gpt-4o-mini",
        temperature: 0.2
    });
    
    if (response.success) {
        console.log("✅ Transaction proposed successfully!");
        console.log("Response:", response.content);
    }
    
    await escrowAdapter.shutdown();
}

sendTransaction();
```

## What Happens Next

1. **AI Analysis**: The system analyzes your natural language request
2. **User Confirmation**: You approve the proposed transaction 
3. **Safe Multisig**: Transaction is submitted to your Safe wallet
4. **Arbiter Verification**: Independent verification before execution
5. **Execution**: Transaction executes on the blockchain

## Next Steps

- **Explore Integrations**: Try [MaiarAI](./integrations/maiarai-integration) or [MCP](./integrations/mcp-client-example) integrations
- **Learn the Library**: Read the complete [Execution Escrow documentation](./components/execution-escrow)
- **Setup MCP**: Follow the [Claude Desktop setup guide](./integrations/mcp-setup)