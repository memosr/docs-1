# MCP Server Setup Guide

Set up the Execution Escrow MCP server for Claude Desktop's Model Context Protocol integration.

## Prerequisites

- Node.js 18+
- Claude Desktop application
- Environment variables configured

## Installation

1. **Install dependencies:**
```bash
cd lib/execution-escrow
pnpm install
npm run build
```

2. **Configure environment variables:**

Create `.env` in the `lib/execution-escrow` directory:

```env
# Ethereum Configuration
PRIVATE_KEY=0x...                    # Agent's private key
SAFE_ADDRESS=0x...                   # Safe multisig address
SIGNER_ADDRESS=0x...                 # Agent's address
RPC_URL=https://ethereum-sepolia-rpc.publicnode.com

# IPFS Configuration
PINATA_JWT=your-pinata-jwt-token
PINATA_GATEWAY=your-pinata-gateway-url

# Nava Network
NAVA_INBOX=0x...                     # Nava inbox contract address
ARBITER_ADDRESS=0x...                # Arbiter address

# Optional
NAVA_RPC=https://rpc.nava.network    # Defaults to mainnet
CHAIN_ID=11155111                    # Defaults to Sepolia
PGP_ARBITER_PUBLIC_KEY="-----BEGIN PGP PUBLIC KEY BLOCK-----..."
PGP_EXECUTOR_PRIVATE_KEY="-----BEGIN PGP PRIVATE KEY BLOCK-----..."
PGP_EXECUTOR_PASSPHRASE=your-passphrase
```

## Claude Desktop Configuration

Add to your Claude Desktop `mcp.json` file:

**Location:**
- macOS: `~/Library/Application Support/Claude/mcp.json`
- Windows: `%APPDATA%\Claude\mcp.json`

```json
{
  "mcpServers": {
    "execution-escrow": {
      "command": "node",
      "args": ["/absolute/path/to/nava-client/lib/execution-escrow/dist/examples/mcp-server.js"],
      "env": {
        "PRIVATE_KEY": "0x...",
        "SAFE_ADDRESS": "0x...",
        "SIGNER_ADDRESS": "0x...",
        "RPC_URL": "https://ethereum-sepolia-rpc.publicnode.com",
        "PINATA_JWT": "your-pinata-jwt-token",
        "PINATA_GATEWAY": "your-pinata-gateway-url",
        "NAVA_INBOX": "0x...",
        "ARBITER_ADDRESS": "0x..."
      }
    }
  }
}
```

## Testing

1. **Build and test:**
```bash
npm run build
npm run test:mcp
```

2. **Restart Claude Desktop**

3. **Verify in Claude:**
Ask: "Send 0.1 ETH to 0x13A09ED508A4221767625F7A4250DE409970b246"

## Available Tools

### `proposeDirectTransaction` (Recommended)
Directly propose transactions with explicit parameters.

**Parameters:**
- `to` (required): Recipient address
- `value` (optional): Value in wei (default: '0')
- `data` (optional): Transaction data (default: '0x')
- `operation` (optional): 0=call, 1=delegateCall (default: 0)
- `userMessage` (required): Transaction description
- `conversationHistory` (optional): Context
- `metadata` (optional): Additional data

### `proposeTransaction`
Process requests with pre-structured transaction data in metadata.

**Parameters:**
- `userMessage` (required): Transaction request
- `conversationHistory` (optional): Context
- `metadata` (required): Must include `transactionDetails` with `to`, `value`, `data`, `operation`

## How It Works

1. User requests transaction in Claude
2. Claude analyzes request and extracts parameters
3. Transaction submitted to Safe multisig
4. User approves in Safe wallet
5. Arbiter verifies transaction
6. Transaction executes on blockchain

## Security Features

- Multi-signature wallet approval required
- Independent arbiter verification
- IPFS transaction documentation
- Optional PGP encryption
- No direct wallet access
- Client-side AI analysis

## Troubleshooting

**Common Issues:**

- **"MCP server not found"**: Check absolute path in `mcp.json`, ensure `dist/examples/mcp-server.js` exists
- **"Environment variable missing"**: Verify all required vars in `mcp.json` env section
- **"Invalid address"**: Ensure proper checksummed Ethereum addresses
- **"Transaction failed"**: Check Safe address, balance, and signer permissions

**Debug Mode:**
```bash
cd lib/execution-escrow
npm run build
node dist/examples/mcp-server.js
```

**Local Testing:**
```bash
npm run test:mcp  # Comprehensive test without Claude Desktop
```

## Examples

**Basic Usage:**
```
User: "Send 0.1 ETH to 0x13A09ED508A4221767625F7A4250DE409970b246"
Claude: [Prepares transaction] → Safe approval → Execution
```

**Programmatic Testing:**
```bash
node dist/examples/mcp-example.js  # See MCP tool interface examples
``` 