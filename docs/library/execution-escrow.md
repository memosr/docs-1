# Execution Escrow Framework

An enterprise-grade TypeScript framework for secure AI agent blockchain transaction processing. Part of Nava's comprehensive security ecosystem, it provides multi-signature escrow, independent verification, and governance processes for autonomous blockchain operations.

## Features

- **🔒 Multi-Signature Security**: Integration with Safe (formerly Gnosis Safe) multisig wallets
- **🔍 Independent Verification**: Arbiter-based transaction verification system
- **🔐 PGP Encryption**: Secure manifest encryption and signing
- **📁 IPFS Storage**: Decentralized storage for transaction manifests
- **⛓️ Dual-Blockchain**: Ethereum + Nava blockchain for enhanced security
- **🤖 Framework Agnostic**: Adapters for MaiarAI, MCP, OpenAI, Anthropic, and more
- **📝 TypeScript**: Full type safety and IntelliSense support

## Architecture

The execution escrow system provides a secure multi-step workflow:

```mermaid
flowchart TD
    A["👤 User Request"] --> B["🤖 AI Agent<br/>Analysis"]
    B --> C["✅ User<br/>Confirmation"]
    C --> D["🔐 Safe Multisig<br/>Submission"]
    D --> E["📁 IPFS Storage<br/>+ PGP Encryption"]
    E --> F["⚖️ Arbiter<br/>Verification"]
    F --> G["⛓️ Nava Blockchain<br/>Recording"]
    G --> H["✨ Transaction<br/>Execution"]
    
    style A fill:#e1f5fe
    style B fill:#f3e5f5
    style C fill:#e8f5e8
    style D fill:#fff3e0
    style E fill:#fce4ec
    style F fill:#f1f8e9
    style G fill:#e3f2fd
    style H fill:#e8f5e8
```

### Workflow Steps:

1. **AI Analysis**: Agent analyzes user request and generates transaction details
2. **User Confirmation**: Clear presentation and explicit user approval required
3. **Safe Multisig**: Transaction submitted to Safe wallet requiring approvals
4. **Manifest Encryption**: Transaction context encrypted with PGP and stored on IPFS
5. **Arbiter Verification**: Independent verification before execution
6. **Blockchain Recording**: Request posted to Nava blockchain for governance

### System Architecture:

```mermaid
graph TB
    subgraph "Client Layer"
        UI[User Interface]
        Agent[AI Agent]
        Adapters["Framework Adapters<br/>OpenAI | Anthropic<br/>MCP | MaiarAI"]
    end
    
    subgraph "Execution Escrow Core"
        Core[ExecutionEscrowCore]
        TxGen[TransactionGenerator]
        Validator[RequestValidator]
        Logger[TransactionLogger]
    end
    
    subgraph "Security Layer"
        PGP[PGP Encryption]
        Safe[Safe Multisig Wallet]
        Arbiter[Arbiter Service]
    end
    
    subgraph "Storage & Network"
        IPFS[IPFS Storage<br/>Pinata Gateway]
        Ethereum[Ethereum Network<br/>Safe Protocol]
        Nava[Nava Blockchain<br/>Governance Layer]
    end
    
    subgraph "External Services"
        RPC[Ethereum RPC]
        PinataAPI[Pinata API]
        NavaRPC[Nava RPC]
    end
    
    UI --> Agent
    Agent --> Adapters
    Adapters --> Core
    Core --> TxGen
    Core --> Validator
    Core --> Logger
    
    Core --> PGP
    Core --> Safe
    Safe --> Arbiter
    
    PGP --> IPFS
    Safe --> Ethereum
    Logger --> Nava
    
    IPFS --> PinataAPI
    Ethereum --> RPC
    Nava --> NavaRPC
    
    Arbiter -.-> IPFS
    Arbiter -.-> Nava
    
    style Core fill:#2196F3,color:#fff
    style Safe fill:#4CAF50,color:#fff
    style Arbiter fill:#FF9800,color:#fff
    style IPFS fill:#9C27B0,color:#fff
    style Ethereum fill:#607D8B,color:#fff
    style Nava fill:#795548,color:#fff
```

## Installation

### Framework-Specific Packages

```bash
# Install specific adapter packages
npm install @navalabs/execution-escrow-openai
npm install @navalabs/execution-escrow-mcp
npm install @navalabs/execution-escrow-maiarai

# Or install all adapters
npm install @navalabs/execution-escrow

# Core packages (installed as dependencies)
# @navalabs/execution-escrow-core
# @navalabs/execution-escrow-shared
```

### Package Architecture

The system is organized as a pnpm workspace with independent, publishable packages:

**Core Packages:**
- `@navalabs/execution-escrow-shared` - Common types, utilities, and configuration
- `@navalabs/execution-escrow-core` - Main ExecutionEscrowCore class and blockchain logic

**Framework Adapters:**
- `@navalabs/execution-escrow-openai` - OpenAI integration with structured output API
- `@navalabs/execution-escrow-mcp` - Model Context Protocol server for Claude Desktop
- `@navalabs/execution-escrow-maiarai` - MaiarAI runtime plugin interface

**Meta Package:**
- `@navalabs/execution-escrow` - Installs all adapters for backward compatibility

## Quick Start

### Core Usage

```typescript
import { ExecutionEscrowCore } from '@navalabs/execution-escrow-core';
import { ConfigFactory } from '@navalabs/execution-escrow-shared';
import type { TransactionRequest, AgentContext } from '@navalabs/execution-escrow-shared';

// Configure the escrow system using ConfigFactory
const config = ConfigFactory.forTesting(); // or ConfigFactory.forOpenAI(), etc.

// Or manual configuration
const config = {
    rpcUrl: "https://ethereum-sepolia-rpc.publicnode.com",
    privateKey: process.env.PRIVATE_KEY!,
    escrowAddress: process.env.SAFE_ADDRESS!,
    signerAddress: process.env.SIGNER_ADDRESS!,
    chainId: "11155111", // Sepolia
    pinataJWT: process.env.PINATA_JWT!,
    pinataGateway: process.env.PINATA_GATEWAY!,
    navaRpc: "https://rpc.nava.network",
    navaInbox: process.env.NAVA_INBOX!,
    arbiterAddress: process.env.ARBITER_ADDRESS!,
    pgpArbiterPublicKey: process.env.PGP_ARBITER_PUBLIC_KEY,
    pgpExecutorPrivateKey: process.env.PGP_EXECUTOR_PRIVATE_KEY,
    pgpExecutorPassphrase: process.env.PGP_EXECUTOR_PASSPHRASE
};

// Initialize the core system
const escrow = new ExecutionEscrowCore(config);
await escrow.init();

// Process a transaction
const transactionRequest: TransactionRequest = {
    to: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
    data: "0x",
    value: "0.1" // 0.1 ETH
};

const context: AgentContext = {
    request: "Send 0.1 ETH to my friend",
    timestamp: Date.now(),
    metadata: { source: "user-request" }
};

const result = await escrow.proposeTransaction(transactionRequest, context);
console.log(result);
```

## Framework Adapters

### OpenAI Integration

```typescript
import OpenAI from 'openai';
import { OpenAIAdapter } from '@navalabs/execution-escrow-openai';
import { ConfigFactory } from '@navalabs/execution-escrow-shared';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });
const config = ConfigFactory.forOpenAI();
const adapter = new OpenAIAdapter(config, openai);

await adapter.init();

const response = await adapter.proposeTransaction({
    messages: [
        { role: "user", content: "Send 0.1 ETH to 0xd8dA6BF2..." }
    ]
});

console.log(response.content);
```

### MCP (Model Context Protocol) Integration

```typescript
import { MCPAdapter } from '@navalabs/execution-escrow-mcp';
import { ConfigFactory } from '@navalabs/execution-escrow-shared';

const config = ConfigFactory.forMCP();
const adapter = new MCPAdapter(config);
await adapter.init();

// Get MCP tools for registration
const tools = adapter.getMCPTools();

// Handle transaction requests
const response = await adapter.proposeTransaction({
    userMessage: "Send 1 ETH to 0xd8dA6BF2...",
    conversationHistory: [...]
});
```

### MaiarAI Plugin Integration

```typescript
import { MaiarAIAdapter } from '@navalabs/execution-escrow-maiarai';
import { ConfigFactory } from '@navalabs/execution-escrow-shared';

class ExecutionEscrowPlugin extends MaiarAIAdapter {
    constructor() {
        const config = ConfigFactory.forMaiarAI();
        super(config);
    }
}

// Register with MaiarAI runtime
const plugin = new ExecutionEscrowPlugin(config);
plugin.setRuntime(runtime);
await plugin.init();
```

## Configuration

### Environment Variables

Create a `.env` file with the following variables:

```env
# Ethereum Configuration
PRIVATE_KEY=0x...
SAFE_ADDRESS=0x...
SIGNER_ADDRESS=0x...
RPC_URL=https://ethereum-sepolia-rpc.publicnode.com

# IPFS Configuration  
PINATA_JWT=your-pinata-jwt-token
PINATA_GATEWAY=your-pinata-gateway

# Nava Blockchain
NAVA_RPC=https://rpc.nava.network
NAVA_INBOX=0x...
ARBITER_ADDRESS=0x...

# PGP Keys (optional)
PGP_ARBITER_PUBLIC_KEY="-----BEGIN PGP PUBLIC KEY BLOCK-----..."
PGP_EXECUTOR_PRIVATE_KEY="-----BEGIN PGP PRIVATE KEY BLOCK-----..."
PGP_EXECUTOR_PASSPHRASE=your-passphrase

# AI API Keys (as needed)
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
```

### Safe Wallet Setup

1. Create a Safe multisig wallet on Sepolia testnet
2. Add your executor address as a signer
3. Configure the required confirmations (recommended: 2+ signers)
4. Note the Safe address for configuration

### PGP Key Generation (Optional)

```bash
# Generate executor key pair
gpg --full-generate-key

# Export public key
gpg --armor --export your-email > executor-public.asc

# Export private key  
gpg --armor --export-secret-key your-email > executor-private.asc
```

## API Reference

### Core Classes

#### `ExecutionEscrowCore`

The main class that handles the escrow logic.

```typescript
class ExecutionEscrowCore {
    constructor(config: ExecutionEscrowConfig)
    async init(): Promise<void>
    async proposeTransaction(request: TransactionRequest, context: AgentContext): Promise<ExecutionResult>
    async shutdown(): Promise<void>
}
```

#### `TransactionGenerator`

Handles AI-powered transaction generation.

```typescript
class TransactionGenerator {
    constructor(aiProvider: AIProvider)
    async generateTransaction(context: AgentContext): Promise<TransactionRequest>
}
```

### Adapters

#### `OpenAIAdapter`

```typescript
class OpenAIAdapter {
    constructor(config: ExecutionEscrowConfig, client: OpenAIClient, model?: string)
    async proposeTransaction(request: OpenAIRequest): Promise<OpenAIResponse>
    async chat(request: OpenAIRequest): Promise<OpenAIResponse>
}
```

### Types

```typescript
interface ExecutionEscrowConfig {
    rpcUrl: string;
    privateKey: string;
    escrowAddress: string;
    signerAddress: string;
    chainId: string;
    pinataJWT: string;
    pinataGateway: string;
    navaRpc: string;
    navaInbox: string;
    arbiterAddress: string;
    pgpArbiterPublicKey?: string;
    pgpExecutorPrivateKey?: string;
    pgpExecutorPassphrase?: string;
}

interface TransactionRequest {
    to: string;
    data: string;
    value: string;
}

interface AgentContext {
    request: string;
    timestamp: number;
    metadata?: Record<string, any>;
}

interface ExecutionResult {
    success: boolean;
    data: {
        userMessage?: string;
        nextSteps?: string;
        arbiterProcess?: string;
        trackingInfo?: {
            ipfsCid: string;
            navaTransactionHash: string;
            safeApprovalTransactionHash: string;
            safeRejectionTransactionHash: string;
        };
        error?: string;
    };
}
```

## Security Considerations

### Best Practices

1. **Private Key Security**: Store private keys securely using environment variables or secret management
2. **Multisig Configuration**: Use multiple signers for your Safe wallet
3. **Network Isolation**: Run on testnets first, use dedicated networks for production
4. **PGP Key Management**: Secure storage and rotation of PGP keys
5. **Monitoring**: Monitor Safe wallet activity and escrow transactions

### Security Features

- **Safe Multisig**: Requires multiple signatures for transaction execution
- **PGP Encryption**: All sensitive data encrypted before IPFS storage
- **Arbiter Verification**: Independent verification step before execution
- **Dual-Blockchain**: Records on both Ethereum and Nava for transparency (TBD)
- **User Confirmation**: Explicit user approval required for all transactions

## Development

### Building

```bash
git clone https://github.com/navalabs-dev/execution-escrow.git
cd execution-escrow
pnpm install
pnpm build
```

### Development Commands

```bash
# Build all packages
pnpm build

# Build with TypeScript project references
npx tsc --build

# Development with watch mode
pnpm dev

# Run tests
pnpm test

# Lint all packages
pnpm lint

# Clean build outputs
pnpm clean
```

### Testing Examples

```bash
# Test MCP adapter
pnpm example:mcp

# Test OpenAI adapter
pnpm example:openai

# Test MaiarAI adapter
pnpm example:maiarai
```

### Package Publishing

```bash
# Publish all packages
pnpm publish:all

# Version bump
pnpm version:patch
pnpm version:minor
pnpm version:major
``` 