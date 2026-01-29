---
sidebar_position: 2
slug: execution-escrow
---

# SDK

Find the Execution Escrow SDK on [GitHub](https://github.com/navalabs-dev/execution-escrow/blob/main/packages/mcp-adapter/README.md)

The Execution Escrow SDK is a TypeScript framework for secure blockchain transaction processing with multi-signature escrow. The SDK provides independent arbiter verification for AI agents and applications through a pnpm workspace architecture with framework-specific adapters.

## Installation

### Framework-Specific Packages

```bash
# Install specific adapter packages
npm install @navalabs/execution-escrow-openai
npm install @navalabs/execution-escrow-mcp
npm install @navalabs/execution-escrow-maiarai

# Or install all adapters
npm install @navalabs/execution-escrow

# Core package (installed as dependency)
# @navalabs/execution-escrow-core
```

### Package Architecture

The system is organized as a pnpm workspace with independent, publishable packages:

**Core Packages:**

- `@navalabs/execution-escrow-core` - Main ExecutionEscrowCore class, blockchain logic, and configuration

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
import {
  ConfigurationService,
  TransactionRequest,
  AgentContext,
} from '@navalabs/execution-escrow-core';

// Configure the escrow system using ConfigurationService
const config = ConfigurationService.createExecutionEscrowConfig();
const configService = new ConfigurationService(config);
configService.validate();

// Or manual configuration
const config = {
  privateKey: process.env.PRIVATE_KEY!,
  pinataJWT: process.env.PINATA_JWT!,
  pinataGateway: process.env.PINATA_GATEWAY!,
  navaRpc: 'https://rpc.nava.network',
  pgpExecutorPrivateKey: process.env.PGP_EXECUTOR_PRIVATE_KEY,
  pgpExecutorPassphrase: process.env.PGP_EXECUTOR_PASSPHRASE,
};

// Initialize the core system
const escrow = new ExecutionEscrowCore(config);
await escrow.init();

// Process a transaction
const transactionRequest: TransactionRequest = {
  to: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
  data: '0x',
  value: '0.1', // 0.1 ETH
};

const context: AgentContext = {
  request: 'Send 0.1 ETH to my friend',
  timestamp: Date.now(),
  metadata: { source: 'user-request' },
};

const result = await escrow.proposeTransaction(transactionRequest, context);
console.log(result);
```

## Framework Adapters

[MCP](./integrations/mcp-client-example.md)

[OpenAI](./integrations/openai-integration.md)

[Maiar](./integrations/maiarai-integration.md)

## Configuration

### Environment Variables

Copy `env.example` to `.env` and configure:

```bash
# Edit .env with your values
cp env.example .env
```


```bash
# Blockchain Configuration
PRIVATE_KEY=0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef

# Pinata Configuration (for IPFS)
PINATA_JWT=your-pinata-jwt-token
PINATA_GATEWAY=your-pinata-gateway-url

# Nava Network Configuration
NAVA_RPC=https://rpc.nava.network

# PGP Configuration
PGP_EXECUTOR_PRIVATE_KEY=-----BEGIN PGP PRIVATE KEY BLOCK-----\n...\n-----END PGP PRIVATE KEY BLOCK-----
PGP_EXECUTOR_PASSPHRASE=your-pgp-passphrase

# API Keys
OPENAI_API_KEY=sk-your-openai-api-key

# Nava API Configuration
NAVA_BASE_URL=https://internal.navalabs.dev/api
NAVA_API_KEY=your-nava-api-key

# Verification Services IDs (Optional, space separated ID for requested verification services, defaults to 0)
# VERIFICATION_SERVICES=

# Debug Configuration (optional)
MCP_LOG_LEVEL=2
```

## Execution Types

The Execution Escrow SDK supports three distinct execution types through a discriminated union configuration pattern. The `executionType` field determines which workflow is used and which configuration fields are required.

### Type 0: DIRECT_USER

User signs and executes transactions directly through their own wallet. No arbiter review or verification process.

**Use Case:** Minimal overhead for trusted environments where users want direct control without oversight.

**Required Configuration:**
- `executionType: 0`
- `escrowAddress`
- `chainId`
- `navaApiKey`

**Example:**
```typescript
const config = {
  executionType: 0,
  escrowAddress: '0x...',
  chainId: '11155111',
  navaApiKey: 'nava_live_...',
  // No PGP keys required
  // No RPC URL required
  // No wallet credentials required
};
```

### Type 1: USER_EXECUTED

Arbiter reviews and verifies transactions, but the user executes them through their own wallet after approval.

**Use Case:** Balance between user control and oversight. Arbiter can block malicious transactions while user maintains execution control.

**Required Configuration:**
- `executionType: 1`
- `escrowAddress`
- `chainId`
- `navaApiKey`
- `pgpExecutorPrivateKey` - For encrypting transaction manifests
- `pgpExecutorPassphrase` - For PGP key decryption

**Example:**
```typescript
const config = {
  executionType: 1,
  escrowAddress: '0x...',
  chainId: '11155111',
  navaApiKey: 'nava_live_...',
  pgpExecutorPrivateKey: '-----BEGIN PGP PRIVATE KEY BLOCK-----\n...',
  pgpExecutorPassphrase: 'your_passphrase',
  // No RPC URL required (user provides via wallet)
  // No wallet credentials required (user signs via wallet)
};
```

### Type 2: AGENT_EXECUTED (Default)

Arbiter reviews and verifies transactions, and the agent automatically executes approved transactions.

**Use Case:** Fully automated agents that can operate autonomously after arbiter approval.

**Required Configuration:**
- `executionType: 2`
- `escrowAddress`
- `chainId`
- `navaApiKey`
- `pgpExecutorPrivateKey` - For encrypting transaction manifests
- `pgpExecutorPassphrase` - For PGP key decryption
- `rpcUrl` - For blockchain interaction
- **Wallet credentials** (choose one):
  - Privy: `privyWalletId` + `privyExecutionPrivateKey`
  - Fireblocks: `fireblocksVaultAccountId` + `fireblocksApiKey` + `fireblocksSecretKey`

**Example (Privy):**
```typescript
const config = {
  executionType: 2,
  escrowAddress: '0x...',
  chainId: '11155111',
  navaApiKey: 'nava_live_...',
  pgpExecutorPrivateKey: '-----BEGIN PGP PRIVATE KEY BLOCK-----\n...',
  pgpExecutorPassphrase: 'your_passphrase',
  rpcUrl: 'https://eth-sepolia.g.alchemy.com/v2/...',
  walletProvider: 'privy',
  privyWalletId: 'did:privy:...',
  privyExecutionPrivateKey: 'MIGHAgEAMBMG...',
};
```

**Example (Fireblocks):**
```typescript
const config = {
  executionType: 2,
  escrowAddress: '0x...',
  chainId: '11155111',
  navaApiKey: 'nava_live_...',
  pgpExecutorPrivateKey: '-----BEGIN PGP PRIVATE KEY BLOCK-----\n...',
  pgpExecutorPassphrase: 'your_passphrase',
  rpcUrl: 'https://eth-sepolia.g.alchemy.com/v2/...',
  walletProvider: 'fireblocks',
  fireblocksVaultAccountId: '0',
  fireblocksApiKey: '...',
  fireblocksSecretKey: '-----BEGIN PRIVATE KEY-----\n...',
};
```

### Configuration Requirements Table

| Field | Type 0 | Type 1 | Type 2 |
|-------|--------|--------|--------|
| `executionType` | ✓ | ✓ | ✓ |
| `escrowAddress` | ✓ | ✓ | ✓ |
| `chainId` | ✓ | ✓ | ✓ |
| `navaApiKey` | ✓ | ✓ | ✓ |
| `pgpExecutorPrivateKey` | | ✓ | ✓ |
| `pgpExecutorPassphrase` | | ✓ | ✓ |
| `rpcUrl` | | | ✓ |
| Wallet credentials | | | ✓ |

### SDK Defaults (Optional Fields)

The following fields have SDK-provided defaults and can be omitted unless you need to override them:

- `navaBaseUrl` - Defaults to `https://api.nava.dev`
- `navaInboxAddress` - Defaults to official Nava Inbox contract address
- `pgpArbiterPublicKey` - Defaults to official arbiter public key
- `walletProvider` - Defaults to `'privy'`
- `privyAppId` - Defaults to Nava Privy application ID

### Type Validation with ExecutionConfigSchema

The SDK uses Zod validation to automatically validate and narrow configuration types at runtime:

```typescript
import { ExecutionConfigSchema } from '@navalabs/execution-escrow-core';

// Raw configuration from environment variables
const configRaw = {
  executionType: parseInt(process.env.EXECUTION_TYPE ?? '2'),
  escrowAddress: process.env.ESCROW_ADDRESS,
  chainId: process.env.CHAIN_ID,
  // ... other fields
};

// Validate and narrow to correct discriminated union type
const config = ExecutionConfigSchema.parse(configRaw);
// TypeScript now knows which fields are present based on executionType

const escrow = new ExecutionEscrowCore(config);
```

The schema automatically:
- Validates required fields for the specified execution type
- Narrows the TypeScript type to the correct variant
- Provides clear error messages for missing or invalid fields
- Prevents invalid combinations (e.g., Type 0 with wallet credentials)

## API Reference

### Core Classes

#### `ExecutionEscrowCore`

The main class that handles the escrow logic.

```typescript
class ExecutionEscrowCore {
  constructor(config: ExecutionEscrowConfig);
  async init(): Promise<void>;
  async proposeTransaction(
    request: TransactionRequest,
    context: AgentContext
  ): Promise<ExecutionResult>;
  async shutdown(): Promise<void>;
}
```

#### `TransactionGenerator`

Handles AI-powered transaction generation.

```typescript
class TransactionGenerator {
  constructor(aiProvider: AIProvider);
  async generateTransaction(context: AgentContext): Promise<TransactionRequest>;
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

### Key Generation

The system requires cryptographic keys for secure operation. Use the built-in key generation tool:

```bash
# Generate P-256 keys for Privy signing
pnpm generate-keys p256

# Generate PGP keys for encryption
pnpm generate-keys pgp

# Generate both key types
pnpm generate-keys both

# Specify output directory
pnpm generate-keys p256 ./my-keys
```

**Important for Privy Integration:**
When generating P-256 keys, the tool will display a base64-encoded private key without PEM headers. This is the correct format for `privyExecutionPrivateKey`:

```javascript
// Correct format (base64 without headers)
export const privyExecutionPrivateKey = `MIGHAgEAMBMGByqGSM49AgEGCCqGSM49AwEHBG0wawIBAQQg...`;

// Incorrect format (with PEM headers) - DO NOT USE
export const privyExecutionPrivateKey = `-----BEGIN PRIVATE KEY-----
MIGHAgEAMBMGByqGSM49AgEGCCqGSM49AwEHBG0wawIBAQQg...
-----END PRIVATE KEY-----`;
```

The key generation script will:
1. Generate keys in the appropriate format
2. Save them to files with timestamps
3. Display the base64 private key for easy copying
4. Provide clear instructions for integration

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